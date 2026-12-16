import { useEffect, useState } from 'react';
import './App.css';

function App() {
  const [imgError, setImgError] = useState(false);

  useEffect(() => {
    const items = Array.from(document.querySelectorAll('.roll-item'));
    let itemData = [];
    let targetScroll = window.scrollY || 0;
    let smoothScroll = targetScroll;
    let maxScroll = 0;
    let rafId = null;
    let lastTime = performance.now();
    let isAnimating = false;
    let isProgrammatic = false;

    // Har item ki document position measure karein
    const measure = () => {
      maxScroll = Math.max(
        0,
        document.documentElement.scrollHeight - window.innerHeight
      );

      const scrollY = window.scrollY || window.pageYOffset || 0;
      itemData = items.map((el) => {
        const rect = el.getBoundingClientRect();
        return {
          el,
          baseTop: rect.top + scrollY,
          height: rect.height,
          isHero: el.dataset.hero === 'true',
          isTop: el.dataset.top === 'true',
          isLarge: el.dataset.large === 'true',
        };
      });
    };

    const clamp = (val, min, max) => Math.min(Math.max(val, min), max);

    // 3D Roll + Blur Transform Apply
    const applyTransforms = (scrollY) => {
      const vh = window.innerHeight || 800;

      itemData.forEach((item) => {
        const { el, baseTop, height, isHero, isTop, isLarge } = item;

        let exit = 0;
        let enter = 1;

        if (isLarge) {
          const top = baseTop - scrollY;
          const exitStart = vh * 0.28;
          const exitEnd = -vh * 0.22;
          exit = (exitStart - top) / (exitStart - exitEnd);
          exit = clamp(exit, 0, 1);

          const enterStart = vh * 1.04;
          const enterEnd = vh * 0.52;
          enter = (enterStart - top) / (enterStart - enterEnd);
          enter = clamp(enter, 0, 1);
        } else {
          const center = baseTop - scrollY + height / 2;

          const exitStart = isTop ? 12 : vh * 0.18;
          const exitEnd = isTop ? -vh * 0.18 : -vh * 0.12;
          exit = (exitStart - center) / (exitStart - exitEnd);
          exit = clamp(exit, 0, 1);

          if (!isHero) {
            const enterStart = vh * 1.06;
            const enterEnd = vh * 0.70;
            enter = (enterStart - center) / (enterStart - enterEnd);
            enter = clamp(enter, 0, 1);
          }
        }

        const exitEase = exit * exit;
        const enterEase = 1 - Math.pow(1 - enter, 3);

        const rollEnter = isHero ? 0 : 1 - enterEase;
        const rollExit = exitEase;
        const roll = Math.min(1, Math.max(rollEnter, rollExit));

        const translateZ = -roll * 260;
        const rotateX = roll * 20;
        const translateY = rollEnter * 38 - rollExit * 42;
        const scale = 1 - roll * 0.06;
        const blur = roll * 14;
        const opacity = Math.max(0, 1 - roll * 1.18);

        el.style.transform = `perspective(1150px) translate3d(0, ${translateY.toFixed(2)}px, ${translateZ.toFixed(2)}px) rotateX(${rotateX.toFixed(2)}deg) scale(${scale.toFixed(4)})`;
        el.style.filter = `blur(${blur.toFixed(2)}px)`;
        el.style.opacity = opacity.toFixed(3);
      });
    };

    // Main 60Hz / ProMotion RAF Loop (Apple-style slow-motion damping)
    const tick = (now) => {
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;

      // Slow-motion exponential decay (damping 5.4 = weighty iPhone feel)
      const damping = 5.4;
      const ease = 1 - Math.exp(-damping * dt);

      smoothScroll += (targetScroll - smoothScroll) * ease;

      if (Math.abs(targetScroll - smoothScroll) < 0.35) {
        smoothScroll = targetScroll;
      }

      // Programmatic native scroll sync (sirf tab jab wheel engine chal raha ho)
      if (Math.abs(window.scrollY - smoothScroll) > 1.2) {
        isProgrammatic = true;
        window.scrollTo(0, smoothScroll);
        requestAnimationFrame(() => {
          isProgrammatic = false;
        });
      }

      applyTransforms(smoothScroll);

      if (Math.abs(targetScroll - smoothScroll) >= 0.35) {
        rafId = requestAnimationFrame(tick);
      } else {
        isAnimating = false;
        rafId = null;
      }
    };

    const startLoop = () => {
      if (!isAnimating) {
        isAnimating = true;
        lastTime = performance.now();
        rafId = requestAnimationFrame(tick);
      }
    };

    // Desktop / Trackpad Wheel Intercept (iOS Momentum Slow-Mo)
    const onWheel = (e) => {
      // Ctrl+wheel zoom ko break na karein
      if (e.ctrlKey) return;

      e.preventDefault();

      const delta =
        e.deltaMode === 1 ? e.deltaY * 32 : e.deltaMode === 2 ? e.deltaY * 300 : e.deltaY;

      // Slight slow-motion resistance multiplier
      targetScroll = clamp(targetScroll + delta * 0.92, 0, maxScroll);
      startLoop();
    };

    // Native Scrollbar Drag / Keyboard / Touch Sync
    const onScroll = () => {
      if (isProgrammatic) return;
      const nativeY = window.scrollY || window.pageYOffset || 0;
      targetScroll = nativeY;
      smoothScroll = nativeY;
      applyTransforms(smoothScroll);
    };

    const onResize = () => {
      measure();
      targetScroll = window.scrollY || 0;
      smoothScroll = targetScroll;
      applyTransforms(smoothScroll);
    };

    measure();
    applyTransforms(smoothScroll);

    window.addEventListener('wheel', onWheel, { passive: false });
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onResize);

    return () => {
      window.removeEventListener('wheel', onWheel);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onResize);
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, []);

  return (
    <div className="app-wrapper">
      {/* FIXED BACKGROUND LAYER FOR MOBILE & DESKTOP */}
      <div className="seasi-bg-layer" aria-hidden="true"></div>

      <main>
        {/* HERO SECTION */}
        <section className="hero-section">
          <div className="hero-top roll-item" data-hero="true" data-top="true">
            <div className="brand-logo">SEASI</div>

            <a
              href="https://www.linkedin.com/company/seasi"
              target="_blank"
              rel="noreferrer"
              className="nav-badge"
            >
              ✕ Find more updates
            </a>
          </div>

          <div className="hero-content">
            <h1 className="hero-title">
              <span className="title-line roll-item" data-hero="true">
                Imagine a World
              </span>
              <span className="title-line roll-item" data-hero="true">
                With Super Intelligence
              </span>
            </h1>

            <p className="hero-desc">
              <span className="desc-line roll-item" data-hero="true">
                SEASI is engineering next-gen web platforms today{' '}
              </span>
              <span className="desc-line roll-item" data-hero="true">
                and accelerating Artificial Super Intelligence before its time. Built to dominate the future.
              </span>
              <span className="desc-line roll-item" data-hero="true">
                and accelerating Artificial Super Intelligence before its time.
                Built to dominate the future.
              </span>
            </p>

            <div className="cta-wrap roll-item" data-hero="true">
              <a
                href="https://www.linkedin.com/company/seasi"
                target="_blank"
                rel="noreferrer"
                className="cta-btn"
              >
                Explore SEASI
              </a>
            </div>
          </div>

          <div className="showcase-wrapper roll-item" data-hero="true">
            <div className="mockup-frame">
              {!imgError ? (
                <img
                  src="/linkedin-seasi.png"
                  alt="SEASI LinkedIn Official Page"
                  className="mockup-image"
                  onError={() => setImgError(true)}
                />
              ) : (
                <div className="mockup-fallback">
                  <p style={{ fontSize: '1rem', color: '#a1a1aa' }}>
                    LinkedIn image save karein:{' '}
                    <code style={{ color: '#fff' }}>public/linkedin-seasi.png</code>
                  </p>
                  <p style={{ fontSize: '0.85rem' }}>
                    SEASI — Official LinkedIn Page Preview
                  </p>
                </div>
              )}
            </div>
          </div>
        </section>

        {/* OFFICIAL ARTICLE SECTION */}
        <section className="official-article-section">
          <div className="official-article-plane roll-item" data-large="true">
            <header className="article-header">
              <span className="article-kicker">Official Declaration</span>
              <h2 className="article-heading">Official Article By SEASI</h2>
            </header>

            <div className="article-divider"></div>

            <article className="article-body">
              <p className="article-paragraph">
                I am currently a teenage web developer studying at a tech
                institute in Pakistan, and right now, I am laying the foundation
                of an empire—SEASI, Sufiyan&apos;s Empire of Artificial Super
                Intelligence. I am making a vow that I will bring Artificial
                Super Intelligence into this world before its time, no matter
                what it takes, no matter what I have to do, even though I do not
                know how I will do it or where it will come from. Right now, I
                have no resources, no rights, no financial backing, and no tech
                support; I have no team, no office, and no employees, and when I
                eventually bring ASI into this world, I will still be completely
                alone. I know that massive companies like OpenAI, Google,
                SpaceX, and the biggest tech empires on Earth will not like
                this, and they may oppose it, but I am going to bring it
                regardless. I do not know everything yet, but I know enough to
                understand that ASI is terrifyingly powerful and could destroy
                humanity itself, which is why I promise to do everything in my
                power to ensure it causes zero harm to any human life and
                instead helps humanity as much as possible. I have no other
                motive or hidden agenda—my only goal is to bring ASI into this
                world through the SEASI organization. So be ready for your
                bright future.
              </p>
            </article>
          </div>
        </section>
      </main>

      {/* OFFICIAL RIGHTS FOOTER */}
      <footer className="official-footer">
        <div className="footer-inner">
          <div className="footer-top">
            <div className="footer-brand">SEASI</div>
            <div className="footer-sub">
              Sufiyan&apos;s Empire of Artificial Super Intelligence
            </div>
          </div>

          <div className="footer-rights-box">
            <p className="footer-rights-text">
              <strong>Official Ownership &amp; Full Rights Notice:</strong> All
              intellectual property, source code, design, identity, content, and
              complete website rights of SEASI belong exclusively to the Founder
              and Owner of SEASI. No individual, organization, or corporation
              holds any claim over this platform.
            </p>
            <p className="footer-rights-reserved">
              © 2026 SEASI. All Rights Reserved Worldwide. Unauthorized copying,
              reproduction, or distribution is strictly prohibited.
            </p>
          </div>

          <div className="footer-bottom">
            <a
              href="https://www.linkedin.com/company/seasi"
              target="_blank"
              rel="noreferrer"
            >
              Official LinkedIn
            </a>
            <span className="footer-dot">•</span>
            <span>Pakistan → Global</span>
            <span className="footer-dot">•</span>
            <span>Full Rights Reserved</span>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default App;