import { useEffect, useState } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

// Components
import Loader from './components/Loader'
import Navbar from './components/Navbar'
import Hero from './components/Hero'
import About from './components/About'
import Services from './components/Services'
import Works from './components/Works'
import Reviews from './components/Reviews'
import Contact from './components/Contact'
import Footer from './components/Footer'
import FloatingElements from './components/FloatingElements'

gsap.registerPlugin(ScrollTrigger)

function App() {
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    // We use gsap.context to properly clean up animations in React Strict Mode.
    // Without this, the second mount (in development) applies animations to elements
    // that already have opacity: 0 inline styles from the first mount!
    const ctx = gsap.context(() => {
      if (loading) return // Don't run scroll animations until loading is done

      // Set initial states
      gsap.set('.stagger-item', { opacity: 0, y: 50 })
      gsap.set('.text-slide-left', { x: -50, opacity: 0 })
      gsap.set('.reveal-section > *', { y: 30, opacity: 0 })
      gsap.set('.scale-reveal', { scale: 0.85, opacity: 0 })

      // Staggered grid reveal
      gsap.utils.toArray('.stagger-group').forEach((group) => {
        const items = group.querySelectorAll('.stagger-item')
        if (!items.length) return
        gsap.to(items, {
          scrollTrigger: {
            trigger: group,
            start: 'top 85%',
            toggleActions: 'play none none reverse',
          },
          opacity: 1,
          y: 0,
          duration: 0.8,
          stagger: 0.15,
          ease: 'power3.out',
        })
      })

      // Text slide-in reveal
      gsap.utils.toArray('.text-slide-left').forEach((el) => {
        gsap.to(el, {
          scrollTrigger: {
            trigger: el,
            start: 'top 85%',
            toggleActions: 'play none none reverse',
          },
          x: 0,
          opacity: 1,
          duration: 1,
          ease: 'power3.out',
        })
      })

      // Parallax images
      gsap.utils.toArray('.parallax-img').forEach((el) => {
        gsap.to(el, {
          scrollTrigger: {
            trigger: el.parentElement,
            start: 'top bottom',
            end: 'bottom top',
            scrub: true,
          },
          y: -80,
          ease: 'none',
        })
      })

      // Section labels reveal
      gsap.utils.toArray('.reveal-section').forEach((el) => {
        gsap.to(el.children, {
          scrollTrigger: {
            trigger: el,
            start: 'top 85%',
            toggleActions: 'play none none reverse',
          },
          y: 0,
          opacity: 1,
          duration: 0.8,
          stagger: 0.2,
          ease: 'power2.out',
        })
      })

      // Scale-in reveal
      gsap.utils.toArray('.scale-reveal').forEach((el) => {
        gsap.to(el, {
          scrollTrigger: {
            trigger: el,
            start: 'top 85%',
            toggleActions: 'play none none reverse',
          },
          scale: 1,
          opacity: 1,
          duration: 1,
          ease: 'power2.out',
        })
      })

      // Refresh ScrollTrigger to recalculate heights
      setTimeout(() => {
        ScrollTrigger.refresh()
      }, 500)
    })

    return () => ctx.revert()
  }, [loading]) // re-run when loading state changes

  return (
    <>
      <Loader onComplete={() => setLoading(false)} />
      
      {!loading && (
        <div className="app-container fade-in">
          <FloatingElements />
          <Navbar />
          <main>
            <Hero />
            <About />
            <Services />
            <Works />
            <Reviews />
            <Contact />
          </main>
          <Footer />
        </div>
      )}
    </>
  )
}

export default App
