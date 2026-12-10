import { useLayoutEffect, useRef } from 'react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { SplitText } from 'gsap/SplitText'
import { CategoryBackdrop } from '../sections/home/CategoryBackdrop'
import { HomeCategories } from '../sections/home/HomeCategories'
import { HomeFinalCta } from '../sections/home/HomeFinalCta'
import { HomeHero } from '../sections/home/HomeHero'
import './home-page.css'

gsap.registerPlugin(ScrollTrigger, SplitText)

const smoothstep = (progress: number) => progress * progress * (3 - 2 * progress)

function wrapLineMotion(lines: Element[], className: string) {
  return lines.map((line) => {
    const layer = document.createElement('span')
    layer.className = className
    line.before(layer)
    layer.append(line)
    return layer
  })
}

export function HomePage() {
  const pageRef = useRef<HTMLDivElement>(null)

  useLayoutEffect(() => {
    const page = pageRef.current
    const journey = page?.querySelector<HTMLElement>('.home-intro-journey')
    const stage = journey?.querySelector<HTMLElement>('.home-intro-journey__stage')
    const about = journey?.querySelector<HTMLElement>('.home-about')
    const workflowAnchor = journey?.querySelector<HTMLElement>('.home-workflow-anchor')
    const workflow = stage?.querySelector<HTMLElement>('.home-workflow')
    const categoriesAnchor = journey?.querySelector<HTMLElement>('#categories')
    const workflowEndAnchor = journey?.querySelector<HTMLElement>('.home-workflow-end')
    const categories = stage?.querySelector<HTMLElement>('.home-categories')
    const categoriesContent = categories?.querySelector<HTMLElement>('.home-categories__content')
    const cubePanel = categoriesContent?.querySelector<HTMLElement>('.home-categories__panel')
    const backdrop = page?.querySelector<HTMLElement>('.category-backdrop')
    const closing = page?.querySelector<HTMLElement>('.home-final-cta')
    const closingTitle = closing?.querySelector<HTMLElement>('.home-final-cta__title')
    const header = page?.closest('.app-layout')?.querySelector<HTMLElement>('.site-header')
    const headerLight = header?.querySelector<HTMLElement>('.site-header__ceiling-light')
    if (!page || !journey || !stage || !about || !workflowAnchor || !workflowEndAnchor || !workflow || !categoriesAnchor || !categories || !categoriesContent || !cubePanel || !backdrop || !closing || !closingTitle) return

    const context = gsap.context(() => {
      const turnLeadIn = 80
      const workflowExitDuration = 0.15
      const arrivalDuration = 0.5
      const copyDuration = 0.32
      const centerHoldDuration = 0.16
      const exitDuration = 0.44
      const exitFadeDuration = 0.2
      const exitArcPeak = 0.54
      const exitArcEnd = 0.22
      const footerPause = 96
      const copySeconds = 0.86
      const centerHoldSeconds = 0.43
      const copyStart = workflowExitDuration + arrivalDuration
      const exitStart = copyStart + copyDuration + centerHoldDuration
      const turnDuration = exitStart + exitDuration
      gsap.set(journey, {
        '--closing-lead-in': `${turnLeadIn}px`, '--closing-scroll-scale': turnDuration, '--closing-footer-gap': '0px',
      })

      const remainingHeight = () => {
        const { paddingTop, paddingBottom } = getComputedStyle(categories)
        const available = categories.clientHeight - parseFloat(paddingTop) - parseFloat(paddingBottom)
        return Math.max(0, categoriesContent.offsetHeight - available)
      }
      const centerX = () => (stage.clientWidth - cubePanel.offsetWidth) / 2
        - categoriesContent.offsetLeft - cubePanel.offsetLeft
      // The content grid has already finished its upward scroll when the cube moves.
      const centerY = () => (stage.clientHeight - cubePanel.offsetHeight) / 2
        - categoriesContent.offsetTop - cubePanel.offsetTop + remainingHeight()
      const exitTravel = () => (stage.clientWidth + cubePanel.offsetWidth) / 2
      const exitArcHeight = () => Math.min(104, stage.clientHeight * 0.14, stage.clientWidth * 0.18)

      const entranceDistance = () => Math.round(journey.offsetTop * 0.26)
      const workflowStart = () => workflowAnchor.offsetTop
      const categoriesStart = () => categoriesAnchor.offsetTop
      const workflowEnd = () => workflowEndAnchor.offsetTop
      const workflowAt = (progress: number) => Math.round(workflowStart() + (workflowEnd() - workflowStart()) * progress)
      const fillEnd = () => Math.round(workflowStart() * 0.47)
      const turnStart = () => workflowEnd() + turnLeadIn
      const footerStart = () => journey.offsetHeight - Math.max(stage.offsetHeight, window.innerHeight)
      let exitScrollDuration = exitDuration
      let exitEndProgress = 1
      const refreshClosingDistance = () => {
        const arrivalDistance = Math.max(Math.hypot(centerX(), centerY()), stage.clientWidth * 0.12, 1)
        const x = exitTravel()
        const y = exitArcHeight()
        const exitDistance = Math.hypot(x * exitArcPeak, y)
          + Math.hypot(x * (1 - exitArcPeak), y * (1 - exitArcEnd))
        exitScrollDuration = arrivalDuration * exitDistance / arrivalDistance
        const belowStage = Math.max(0, window.innerHeight - stage.offsetHeight)
        journey.style.setProperty('--closing-scroll-scale', String(exitStart + exitScrollDuration))
        journey.style.setProperty('--closing-footer-gap', `${belowStage + footerPause}px`)
        const distance = footerStart() - turnStart()
        exitEndProgress = (distance - footerPause) / distance
      }
      refreshClosingDistance()
      ScrollTrigger.addEventListener('refreshInit', refreshClosingDistance)
      const turnAt = (time: number) => {
        const distance = (footerStart() - turnStart() - footerPause) * time / (exitStart + exitScrollDuration)
        return `top top-=${turnStart() + distance}`
      }
      const workflowContent = workflow.querySelectorAll('.home-workflow__stage-content')
      let lineMotion: gsap.Context | undefined
      const intro = SplitText.create('.home-about__copy', {
        type: 'lines', mask: 'lines', tag: 'span', linesClass: 'home-about__line', autoSplit: true,
        onRevert: () => lineMotion?.revert(),
        onSplit({ lines }) {
          // Rebuild the line animations when the text wraps at a new width.
          const exitLayers = wrapLineMotion(lines, 'home-about__line-exit')
          lineMotion = gsap.context(() => {
            gsap.fromTo(lines, { yPercent: 110 }, {
              yPercent: 0, ease: 'power2.out', stagger: 0.09,
              scrollTrigger: {
                trigger: journey, start: () => `top top+=${entranceDistance()}`,
                end: 'top top-=55', scrub: true,
              },
            })
            gsap.fromTo(lines, { '--line-fill': '0%' }, {
              '--line-fill': '100%', duration: 1, ease: 'none', stagger: 1,
              scrollTrigger: {
                trigger: journey, start: 'top top-=55',
                end: () => `top top-=${fillEnd()}`,
                scrub: true,
              },
            })
            const handoff = gsap.timeline({
              scrollTrigger: {
                trigger: journey, start: () => `top top-=${fillEnd()}`,
                end: () => `top top-=${workflowStart()}`, scrub: 0.34,
              },
            })
            handoff.fromTo(exitLayers, { yPercent: 0 }, {
              yPercent: -110, duration: 0.22, ease: 'power1.inOut', stagger: { amount: 0.18 },
            }, 0)
            handoff.fromTo(about, { autoAlpha: 1 }, {
              autoAlpha: 0, duration: 0.54, ease: 'power1.inOut',
            }, 0.46)
            handoff.fromTo([backdrop, categories], { autoAlpha: 0 }, {
              autoAlpha: 1, duration: 0.54, ease: 'power1.inOut',
            }, 0.46)
            if (headerLight) {
              handoff.fromTo(headerLight, { '--home-ceiling-opacity': 1 }, {
                '--home-ceiling-opacity': 0, duration: 0.54, ease: 'power1.inOut',
              }, 0.46)
            }
          }, about)
        },
      })

      gsap.fromTo(about, { '--intro-surface': 0 }, {
        '--intro-surface': 1, ease: 'none',
        scrollTrigger: { trigger: journey, start: () => `top top+=${entranceDistance()}`, end: 'top top', scrub: true },
      })

      gsap.fromTo(workflowContent, { autoAlpha: 0, y: 12 }, {
        autoAlpha: 1, y: 0, duration: 0.21, ease: 'power1.out', stagger: 0.14,
        scrollTrigger: {
          trigger: journey, start: () => `top top-=${workflowStart()}`,
          end: () => `top top-=${categoriesStart()}`, scrub: 0.42,
        },
      })

      const workflowScroll = gsap.fromTo(categoriesContent, { y: 0 }, {
        y: () => -remainingHeight(),
        ease: 'none',
        scrollTrigger: {
          trigger: journey, start: () => `top top-=${categoriesStart()}`,
          end: () => `top top-=${workflowAt(0.86)}`,
          scrub: true, invalidateOnRefresh: true,
        },
      })
      const revealFocusedCategory = ({ target }: FocusEvent) => {
        if (!(target instanceof HTMLElement) || !target.matches(':focus-visible')) return
        const bounds = target.getBoundingClientRect()
        const headerBottom = header?.getBoundingClientRect().bottom ?? 0
        if (bounds.top >= headerBottom && bounds.bottom <= window.innerHeight) return
        const trigger = workflowScroll.scrollTrigger
        if (!trigger) return
        const shift = (bounds.top + bounds.bottom - headerBottom - window.innerHeight) / 2
          - Number(gsap.getProperty(categoriesContent, 'y'))
        const progress = gsap.utils.clamp(0, 1, shift / Math.max(1, remainingHeight()))
        window.scrollTo({ top: gsap.utils.interpolate(trigger.start, trigger.end, progress), behavior: 'instant' })
      }
      categories.addEventListener('focusin', revealFocusedCategory)

      const workflowLinks = workflow.querySelectorAll('.home-workflow__step-link')
      const workflowText = SplitText.create(categories.querySelectorAll('.home-workflow__copy'), {
        type: 'lines', mask: 'lines', tag: 'span', linesClass: 'home-workflow__line', aria: 'none', autoSplit: true,
        onSplit({ lines }) {
          const exitMotion = { yPercent: -110, ease: 'power1.inOut' }
          const detailSelector = '.home-workflow__stage'
          const introLines = lines.filter((line) => !line.closest(detailSelector))
          const detailLines = lines.filter((line) => line.closest(detailSelector))
          const exit = gsap.timeline({
            scrollTrigger: {
              trigger: journey, start: () => turnAt(0), end: () => turnAt(workflowExitDuration), scrub: 0.28,
            },
          })
          exit.fromTo(introLines, { yPercent: 0 }, {
            ...exitMotion, duration: 0.14, stagger: { amount: 0.06 },
          }, 0)
          exit.fromTo(detailLines, { yPercent: 0 }, {
            ...exitMotion, duration: 0.21, stagger: { amount: 0.22 },
          }, 0.15)
          exit.fromTo(workflowLinks, { autoAlpha: 1 }, { autoAlpha: 0, duration: 0.22, ease: 'power1.inOut' }, 0.36)
          return exit
        },
      })

      let closingMotion: gsap.Context | undefined
      const closingText = SplitText.create(closingTitle, {
        type: 'lines', mask: 'lines', tag: 'span', linesClass: 'home-final-cta__line', autoSplit: true,
        onRevert: () => closingMotion?.revert(),
        onSplit({ lines }) {
          const revealLayers = wrapLineMotion(lines, 'home-final-cta__line-reveal')
          const lineDuration = copySeconds / Math.max(1, revealLayers.length)
          closingMotion = gsap.context(() => {
            const turn = gsap.timeline({ paused: true, defaults: { ease: smoothstep } })
            turn.fromTo(cubePanel, { x: 0, y: 0, scale: 1, '--die-brightness': 1, '--die-floor-opacity': 1 }, {
              x: centerX, y: centerY, scale: 0.9, '--die-brightness': 1.34, duration: arrivalDuration,
              '--die-floor-opacity': 0,
            }, workflowExitDuration)
            turn.to('.home-categories__surface', { opacity: 0, duration: arrivalDuration }, workflowExitDuration)
            turn.set(closing, { visibility: 'visible' }, copyStart)

            turn.to(cubePanel, {
              x: () => centerX() - exitTravel(),
              scale: 0.72, '--die-brightness': 0.48, duration: exitDuration,
            }, exitStart)
            turn.to(cubePanel, {
              y: () => centerY() - exitArcHeight(), duration: exitDuration * exitArcPeak, ease: 'sine.inOut',
            }, exitStart)
            turn.to(cubePanel, {
              y: () => centerY() - exitArcHeight() * exitArcEnd,
              duration: exitDuration * (1 - exitArcPeak), ease: 'sine.inOut',
            }, exitStart + exitDuration * exitArcPeak)
            turn.to(cubePanel, { opacity: 0, duration: exitFadeDuration }, turnDuration - exitFadeDuration)

            const scroll = { progress: 0 }
            let scrollTime = 0
            const exitReadiness = { progress: 0 }
            const syncTurn = () => {
              // A fast scroll can reach the exit while the last line is still appearing.
              const exitTime = Math.max(0, scrollTime - exitStart) * exitReadiness.progress
              turn.time(Math.min(scrollTime, exitStart) + exitTime)
              categories.inert = exitTime > 0
            }
            const reveal = gsap.timeline({ paused: true, onUpdate: syncTurn })
            reveal.fromTo(revealLayers, { yPercent: 110 }, {
              yPercent: 0, duration: lineDuration, stagger: lineDuration, ease: 'power1.inOut',
            })
            reveal.to(exitReadiness, { progress: 1, duration: 0.2, ease: 'power1.out' }, copySeconds + centerHoldSeconds)

            gsap.to(scroll, {
              progress: 1, ease: 'none',
              onUpdate() {
                const distance = Math.min(1, scroll.progress / exitEndProgress) * (exitStart + exitScrollDuration)
                const exitProgress = Math.max(0, distance - exitStart) / exitScrollDuration
                scrollTime = Math.min(distance, exitStart) + exitProgress * exitDuration
                if (scroll.progress >= 1 && reveal.progress() < 1) {
                  // A jump to the footer must also settle the pinned scene before it releases.
                  reveal.progress(1, true)
                } else if (scrollTime >= copyStart) {
                  if (reveal.paused()) reveal.play()
                } else if (!reveal.paused() || reveal.time() > 0) {
                  reveal.pause(0, true)
                }
                syncTurn()
              },
              scrollTrigger: {
                trigger: journey, start: () => turnAt(0), end: () => `top top-=${footerStart()}`,
                scrub: true,
                onRefresh() {
                  const time = turn.time()
                  turn.revert({ kill: false }).invalidate().render(time, true, true)
                },
              },
            })
          }, stage)
        },
      })

      return () => {
        ScrollTrigger.removeEventListener('refreshInit', refreshClosingDistance)
        categories.removeEventListener('focusin', revealFocusedCategory)
        intro.revert()
        workflowText.revert()
        closingText.revert()
        categories.inert = false
      }
    }, page)

    return () => context.revert()
  }, [])

  return (
    <div className="home-page" ref={pageRef}>
      <CategoryBackdrop />
      <HomeHero />
      <div className="home-intro-journey">
        <div className="home-intro-journey__stage">
          <section id="about-dive" className="home-about" aria-labelledby="dive-about-title" tabIndex={-1}>
            <div className="page-container home-about__inner">
              <h2 id="dive-about-title" className="home-about__lead home-about__copy">디자인부터 퍼블리싱까지<br />더 깊이 탐색하세요</h2>
              <p className="home-about__description home-about__copy">
                DIVE는 UI/UX 디자이너와 웹 퍼블리셔가 실무 자료를 쉽게 찾을 수 있도록 만든 가이드입니다.
                UI/UX 레퍼런스, AI 도구, 디자인 리소스, 반응형 웹, 웹 라이브러리와 퍼블리싱 가이드를
                목적에 맞게 탐색할 수 있습니다.
              </p>
            </div>
          </section>
          <HomeCategories />
          <HomeFinalCta />
        </div>
        <div className="home-workflow-anchor" />
        <div id="categories" className="home-categories-anchor" />
        <div className="home-workflow-end" />
      </div>
    </div>
  )
}
