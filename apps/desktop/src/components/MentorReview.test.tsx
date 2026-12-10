// @vitest-environment happy-dom
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { MENTOR_CHAPTERS, MentorReviewModal } from './MentorReview';

class FakeUtterance {
  text: string;
  rate = 1;
  pitch = 1;
  lang = 'en-US';
  voice: SpeechSynthesisVoice | null = null;
  onstart: (() => void) | null = null;
  onend: (() => void) | null = null;
  onerror: (() => void) | null = null;
  constructor(text: string) {
    this.text = text;
  }
}

let root: Root;
let container: HTMLDivElement;
let spoken: FakeUtterance[];
let cancelSpy: ReturnType<typeof vi.fn>;
let speakSpy: ReturnType<typeof vi.fn>;

beforeEach(() => {
  Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });
  spoken = [];
  cancelSpy = vi.fn();
  speakSpy = vi.fn((u: FakeUtterance) => {
    spoken.push(u);
    u.onstart?.();
  });
  Object.defineProperty(window, 'speechSynthesis', {
    configurable: true,
    value: {
      speak: speakSpy,
      cancel: cancelSpy,
      getVoices: () => [],
    },
  });
  vi.stubGlobal('SpeechSynthesisUtterance', FakeUtterance);
  container = document.createElement('div');
  document.body.append(container);
  root = createRoot(container);
});

afterEach(async () => {
  await act(async () => root.unmount());
  container.remove();
  vi.unstubAllGlobals();
});

describe('MentorReviewModal video-format architecture walkthrough', () => {
  it('starts automated voice narration, advances chapters on utterance end, and cancels on close', async () => {
    const onClose = vi.fn();
    await act(async () =>
      root.render(<MentorReviewModal open={true} onClose={onClose} />),
    );

    expect(container.textContent).toContain(
      'Chapter 01: What Is GridForge AI?',
    );
    expect(container.textContent).toContain(MENTOR_CHAPTERS[0]!.narration);
    expect(speakSpy).toHaveBeenCalledTimes(1);
    expect(spoken[0]!.text).toBe(MENTOR_CHAPTERS[0]!.narration);

    // Completing chapter 1 voiceover auto-advances to chapter 2.
    await act(async () => {
      spoken[0]!.onend?.();
    });
    expect(container.textContent).toContain(
      'Chapter 02: The 14-Step Non-Negotiable Decision Chain',
    );
    expect(speakSpy).toHaveBeenCalledTimes(2);

    // Jump directly to the BrightCrate FMCG Startup Plant chapter.
    const fmcgBtn = Array.from(container.querySelectorAll('button')).find((b) =>
      b.textContent?.includes('BrightCrate FMCG Startup Plant'),
    );
    expect(fmcgBtn).toBeTruthy();
    await act(async () => fmcgBtn!.click());
    expect(container.textContent).toContain('FMCG-PAS-01');
    expect(container.textContent).toContain('FMCG-OVN-01');

    // Muting cancels speech without closing the walkthrough.
    const muteBtn = container.querySelector(
      'button[aria-label="Mute automated voice"]',
    ) as HTMLButtonElement;
    await act(async () => muteBtn.click());
    expect(cancelSpy).toHaveBeenCalled();
    expect(container.textContent).toContain('Voice muted');

    // Closing triggers cleanup and callback.
    const closeBtn = container.querySelector(
      'button[aria-label="Close Mentor Review"]',
    ) as HTMLButtonElement;
    await act(async () => closeBtn.click());
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('shows completion slate after the final chapter finishes', async () => {
    await act(async () =>
      root.render(<MentorReviewModal open={true} onClose={() => {}} />),
    );
    const lastChapterBtn = Array.from(
      container.querySelectorAll('button'),
    ).find((b) => b.textContent?.includes('Three-Client Triangle'));
    expect(lastChapterBtn).toBeTruthy();
    await act(async () => lastChapterBtn!.click());
    const lastUtterance = spoken[spoken.length - 1]!;
    await act(async () => {
      lastUtterance.onend?.();
    });
    expect(container.textContent).toContain(
      'Architecture Walkthrough Complete',
    );
  });
});
