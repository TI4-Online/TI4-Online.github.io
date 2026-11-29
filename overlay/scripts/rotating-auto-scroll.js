"use strict";

/**
 * Auto-scrolls the active rotating panel's `.rotating-scroll` container
 * when its content overflows, without displaying scrollbars.
 */
class RotatingAutoScroll {
  constructor(speedPxPerSec = 30, pauseMs = 2000) {
    this._speedPxPerSec = speedPxPerSec;
    this._pauseMs = pauseMs;
    this._activeContainer = undefined;
    this._scrollEl = undefined;
    this._scrollPos = 0;
    this._phase = "pause-top";
    this._pauseRemaining = pauseMs;
    this._lastTimestamp = undefined;

    requestAnimationFrame((ts) => this._tick(ts));
  }

  /**
   * Marks the given rotating container (`#rotating-1` or `#rotating-2`) as active.
   * Resets scroll position only when switching to a different container.
   */
  setActive(container) {
    if (!container || container === this._activeContainer) {
      return;
    }
    this._activeContainer = container;
    this._scrollEl = container.getElementsByClassName("rotating-scroll")[0];
    this._reset();
  }

  _reset() {
    this._scrollPos = 0;
    this._phase = "pause-top";
    this._pauseRemaining = this._pauseMs;
    if (this._scrollEl) {
      this._scrollEl.scrollTop = 0;
    }
  }

  _tick(timestamp) {
    if (this._lastTimestamp === undefined) {
      this._lastTimestamp = timestamp;
    }
    const dtMs = Math.min(timestamp - this._lastTimestamp, 100);
    this._lastTimestamp = timestamp;

    const el = this._scrollEl;
    if (el) {
      const maxScroll = el.scrollHeight - el.clientHeight;
      if (maxScroll <= 0) {
        if (this._scrollPos !== 0 || el.scrollTop !== 0) {
          this._reset();
        }
      } else {
        this._advance(el, maxScroll, dtMs);
      }
    }

    requestAnimationFrame((ts) => this._tick(ts));
  }

  _advance(el, maxScroll, dtMs) {
    if (this._phase === "pause-top") {
      this._pauseRemaining -= dtMs;
      if (this._pauseRemaining <= 0) {
        this._phase = "down";
      }
      return;
    }

    if (this._phase === "pause-bottom") {
      this._pauseRemaining -= dtMs;
      if (this._pauseRemaining <= 0) {
        this._phase = "up";
      }
      return;
    }

    const delta = (this._speedPxPerSec * dtMs) / 1000;
    if (this._phase === "down") {
      this._scrollPos = Math.min(maxScroll, this._scrollPos + delta);
      el.scrollTop = this._scrollPos;
      if (this._scrollPos >= maxScroll) {
        this._phase = "pause-bottom";
        this._pauseRemaining = this._pauseMs;
      }
    } else if (this._phase === "up") {
      this._scrollPos = Math.max(0, this._scrollPos - delta);
      el.scrollTop = this._scrollPos;
      if (this._scrollPos <= 0) {
        this._phase = "pause-top";
        this._pauseRemaining = this._pauseMs;
      }
    }
  }
}
