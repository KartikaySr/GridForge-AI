"""Assemble the standalone deploy-web/ directory for single-folder Vercel deployment.

Copies the production Web Portal frontend (`apps/web`), its generated Portal API
types (`packages/api-client/portal.generated.ts`), and the exact transitive Python
module closure of `cloud.vercel_portal` into `deploy-web/` without modifying the
existing monorepo structure.
"""

from __future__ import annotations

import ast
import json
import shutil
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
TARGET = ROOT / "deploy-web"
LOCAL_PY_ROOTS = {"cloud", "services", "edge", "simulator"}


def trace_python_closure(entry_module: str) -> list[Path]:
    visited: set[str] = set()
    files: set[Path] = set()

    def resolve_module(module: str) -> Path | None:
        parts = module.split(".")
        if parts[0] not in LOCAL_PY_ROOTS:
            return None
        file_candidate = ROOT.joinpath(*parts).with_suffix(".py")
        if file_candidate.is_file():
            return file_candidate
        pkg_candidate = ROOT.joinpath(*parts, "__init__.py")
        if pkg_candidate.is_file():
            return pkg_candidate
        return None

    def walk(module: str) -> None:
        if module in visited:
            return
        visited.add(module)
        path = resolve_module(module)
        if not path:
            return
        files.add(path.relative_to(ROOT))
        parts = module.split(".")
        for depth in range(1, len(parts)):
            init_file = ROOT.joinpath(*parts[:depth], "__init__.py")
            if init_file.is_file():
                files.add(init_file.relative_to(ROOT))
        tree = ast.parse(path.read_text(encoding="utf-8"))
        for node in ast.walk(tree):
            if isinstance(node, ast.Import):
                for alias in node.names:
                    walk(alias.name)
            elif isinstance(node, ast.ImportFrom) and node.module:
                walk(node.module)
                for alias in node.names:
                    walk(f"{node.module}.{alias.name}")

    walk(entry_module)
    return sorted(files)


def copy_file(src: Path, dst: Path) -> None:
    dst.parent.mkdir(parents=True, exist_ok=True)
    shutil.copy2(src, dst)


def assemble() -> None:
    # Preserve node_modules if already installed locally during re-sync
    preserved_nm = TARGET / "node_modules"
    preserved_lock = TARGET / "package-lock.json"
    if TARGET.exists():
        for child in list(TARGET.iterdir()):
            if child in {preserved_nm, preserved_lock}:
                continue
            if child.is_dir():
                shutil.rmtree(child)
            else:
                child.unlink()
    else:
        TARGET.mkdir(parents=True, exist_ok=True)

    # 1. Copy production web frontend files (excluding unit test files)
    copy_file(ROOT / "apps/web/index.html", TARGET / "index.html")
    web_src = ROOT / "apps/web/src"
    for src_file in sorted(web_src.rglob("*")):
        if not src_file.is_file():
            continue
        if ".test." in src_file.name:
            continue
        rel = src_file.relative_to(web_src)
        copy_file(src_file, TARGET / "src" / rel)

    # 2. Bundle Portal TypeScript contracts locally so @gridforge/api-client resolves standalone
    copy_file(
        ROOT / "packages/api-client/portal.generated.ts",
        TARGET / "src/contracts/portal.generated.ts",
    )
    (TARGET / "src/contracts/index.ts").write_text(
        "import type { components as portalComponents } from './portal.generated';\n"
        "export type PortalIdentity = portalComponents['schemas']['PortalIdentity'];\n"
        "export type Portfolio = portalComponents['schemas']['Portfolio'];\n"
        "export type PortalHistory = portalComponents['schemas']['PortalHistory'];\n"
        "export type PortalEvent = portalComponents['schemas']['PortalEvent'];\n"
        "export type PortalFacility = portalComponents['schemas']['PortalFacility'];\n"
        "export type MobileSession = portalComponents['schemas']['MobileSession'];\n"
        "export type FieldReportWrite = portalComponents['schemas']['FieldReportWrite'];\n"
        "export type FieldReportReceipt = portalComponents['schemas']['FieldReportReceipt'];\n"
        "export type FieldReportHistory = portalComponents['schemas']['FieldReportHistory'];\n",
        encoding="utf-8",
    )

    # 3. Copy standalone package.json (no monorepo workspace dependency)
    web_pkg = json.loads((ROOT / "apps/web/package.json").read_text(encoding="utf-8"))
    deps = {
        k: v for k, v in web_pkg.get("dependencies", {}).items() if k != "@gridforge/api-client"
    }
    standalone_pkg = {
        "name": "gridforge-web-deploy",
        "version": web_pkg.get("version", "0.1.0"),
        "private": True,
        "type": "module",
        "engines": {"node": ">=22.14 <23"},
        "scripts": {
            "dev": "vite",
            "build": "tsc && vite build",
            "typecheck": "tsc --noEmit",
            "preview": "vite preview",
        },
        "dependencies": deps,
        "devDependencies": web_pkg.get("devDependencies", {}),
    }
    (TARGET / "package.json").write_text(
        json.dumps(standalone_pkg, indent=2) + "\n", encoding="utf-8"
    )

    # 4. Standalone tsconfig.json (inlines tsconfig.base.json + maps @gridforge/api-client)
    standalone_tsconfig = {
        "compilerOptions": {
            "target": "ES2022",
            "lib": ["ES2022", "DOM"],
            "strict": True,
            "skipLibCheck": True,
            "esModuleInterop": True,
            "forceConsistentCasingInFileNames": True,
            "module": "ESNext",
            "moduleResolution": "Bundler",
            "resolveJsonModule": True,
            "isolatedModules": True,
            "noEmit": True,
            "jsx": "react-jsx",
            "types": ["vite/client", "node"],
            "paths": {"@gridforge/api-client": ["./src/contracts/index.ts"]},
        },
        "include": ["src", "vite.config.ts"],
    }
    (TARGET / "tsconfig.json").write_text(
        json.dumps(standalone_tsconfig, indent=2) + "\n", encoding="utf-8"
    )

    # 5. Standalone vite.config.ts with alias for @gridforge/api-client
    (TARGET / "vite.config.ts").write_text(
        "import path from 'node:path';\n"
        "import { defineConfig } from 'vite';\n"
        "import react from '@vitejs/plugin-react';\n"
        "\n"
        "export default defineConfig({\n"
        "  plugins: [react()],\n"
        "  resolve: {\n"
        "    alias: {\n"
        "      '@gridforge/api-client': path.resolve(\n"
        "        import.meta.dirname,\n"
        "        'src/contracts/index.ts',\n"
        "      ),\n"
        "    },\n"
        "  },\n"
        "  server: {\n"
        "    host: '127.0.0.1',\n"
        "    port: 5174,\n"
        "    strictPort: true,\n"
        "    proxy: { '/api': { target: 'http://127.0.0.1:8082', changeOrigin: false } },\n"
        "  },\n"
        "  preview: { host: '127.0.0.1', port: 4174 },\n"
        "});\n",
        encoding="utf-8",
    )

    # 6. Copy exact transitive Python module closure for cloud.vercel_portal
    py_files = trace_python_closure("cloud.vercel_portal")
    for rel_py in py_files:
        copy_file(ROOT / rel_py, TARGET / rel_py)

    # 7. Vercel Python Serverless Function entrypoint (api/index.py)
    api_dir = TARGET / "api"
    api_dir.mkdir(parents=True, exist_ok=True)
    (api_dir / "index.py").write_text(
        '"""Standalone Vercel ASGI entrypoint for GridForge Web & Mobile Portal."""\n'
        "\n"
        "from __future__ import annotations\n"
        "\n"
        "import os\n"
        "import sys\n"
        "from pathlib import Path\n"
        "\n"
        "ROOT = Path(__file__).resolve().parents[1]\n"
        "if str(ROOT) not in sys.path:\n"
        "    sys.path.insert(0, str(ROOT))\n"
        "\n"
        "from cloud.portal import create_portal_app  # noqa: E402\n"
        "\n"
        "\n"
        "def _resolve_origin() -> str:\n"
        '    explicit = os.environ.get("GRIDFORGE_WEB_ORIGIN", "").strip().rstrip("/")\n'
        "    if explicit:\n"
        "        return explicit\n"
        '    prod_host = os.environ.get("VERCEL_PROJECT_PRODUCTION_URL", "").strip()\n'
        "    if prod_host:\n"
        '        return f"https://{prod_host}"\n'
        '    deploy_host = os.environ.get("VERCEL_URL", "").strip()\n'
        "    if deploy_host:\n"
        '        return f"https://{deploy_host}"\n'
        "    raise RuntimeError(\n"
        '        "Set GRIDFORGE_WEB_ORIGIN to your Vercel HTTPS URL (e.g. https://your-app.vercel.app)"\n'
        "    )\n"
        "\n"
        "\n"
        "app = create_portal_app(\n"
        '    os.environ["GRIDFORGE_CLOUD_DATABASE_URL"],\n'
        "    _resolve_origin(),\n"
        "    secure=True,\n"
        "    migrate=False,\n"
        "    loginless=True,\n"
        ")\n",
        encoding="utf-8",
    )

    # 8. Python requirements.txt for Vercel serverless runtime (exact versions from pyproject.toml)
    (TARGET / "requirements.txt").write_text(
        "fastapi==0.141.1\n"
        "starlette==1.6.0\n"
        "uvicorn[standard]==0.35.0\n"
        "pydantic==2.11.7\n"
        "psycopg[binary]>=3.2,<4\n",
        encoding="utf-8",
    )

    # 9. Standalone vercel.json (Vite SPA + Python FastAPI Serverless Function under /api/*)
    vercel_config = {
        "$schema": "https://openapi.vercel.sh/vercel.json",
        "framework": "vite",
        "buildCommand": "npm run build",
        "outputDirectory": "dist",
        "rewrites": [
            {"source": "/api/(.*)", "destination": "/api/index.py"},
            {"source": "/((?!api/).*)", "destination": "/index.html"},
        ],
    }
    (TARGET / "vercel.json").write_text(
        json.dumps(vercel_config, indent=2) + "\n", encoding="utf-8"
    )

    # 10. Concise deployment README inside deploy-web/
    (TARGET / "README.md").write_text(
        "# GridForge AI — Standalone Vercel Deployment (`deploy-web`)\n"
        "\n"
        "Self-contained folder bundling the React/Vite Web Portal frontend and the FastAPI\n"
        "Portal/Mobile API (`/api/v1/*` and `/api/v1/mobile/*`) connected to Supabase PostgreSQL.\n"
        "\n"
        "## Deploy to Vercel\n"
        "\n"
        "1. Import the `GridForge-AI` repository in Vercel.\n"
        "2. Set **Root Directory** to `deploy-web`.\n"
        "3. Add **Environment Variables**:\n"
        "   - `GRIDFORGE_CLOUD_DATABASE_URL` — Supabase Session Pooler URI (from `.env.local`)\n"
        "   - `GRIDFORGE_WEB_ORIGIN` — your deployed Vercel HTTPS URL, e.g. "
        "`https://your-app.vercel.app` (no trailing slash)\n"
        "4. Click **Deploy**.\n"
        "\n"
        "## Refresh from Monorepo\n"
        "\n"
        "After editing `apps/web` or `cloud/`, regenerate this folder from the repo root:\n"
        "\n"
        "```sh\n"
        "uv run python -m scripts.sync_deploy_web\n"
        "```\n",
        encoding="utf-8",
    )

    print(
        f"Assembled deploy-web/ with {len(py_files)} Python modules and standalone Vite frontend."
    )


if __name__ == "__main__":
    assemble()
