import { Link, useRouterState, type LinkProps } from "@tanstack/react-router"
import { useEffect, useRef, useState } from "react"
import Loader from "./loader"

export function LoaderLink(props: LinkProps & { children: React.ReactNode; onClick?: (e: React.MouseEvent<HTMLAnchorElement>) => void; className?: string }) {
  const [showLoader, setShowLoader] = useState(false)
  const timerRef = useRef<number | null>(null)
  
  // Watch global router loading state
  const isGlobalLoading = useRouterState({ select: (s) => s.isLoading })

  useEffect(() => {
    // When navigation finishes (or if it never started because of error)
    if (!isGlobalLoading) {
      if (timerRef.current) clearTimeout(timerRef.current)
      setShowLoader(false)
    }
  }, [isGlobalLoading])

  const handleClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    props.onClick?.(e)
    
    // ⏳ Wait 150ms. If navigation finishes before this, the loader NEVER shows.
    timerRef.current = window.setTimeout(() => {
      setShowLoader(true)
    }, 150)
  }
  
    return (
      <Link 
        {...props} 
        onClick={handleClick}
        // Optional: Disable link while loading to prevent double clicks
        disabled={showLoader} 
        className={` ${props.className ?? ""}`}
      >
        {/* 4. Conditionally render Spinner */}        
        {props.children}
        {showLoader && <Loader />}
      </Link>
    )
  }