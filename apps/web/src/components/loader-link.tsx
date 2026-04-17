import { Link, useRouterState, type LinkProps } from "@tanstack/react-router"
import { useEffect, useRef, useState } from "react"
import { Loader2 } from "lucide-react"

export function LoaderLink(props: LinkProps & { children: React.ReactNode; onClick?: (e: React.MouseEvent<HTMLAnchorElement>) => void; className?: string }) {
  const [showLoader, setShowLoader] = useState(false)
  const timerRef = useRef<number | null>(null)
  
  const isGlobalLoading = useRouterState({ select: (s) => s.isLoading })

  useEffect(() => {
    if (!isGlobalLoading) {
      if (timerRef.current) clearTimeout(timerRef.current)
      setShowLoader(false)
    }
  }, [isGlobalLoading])

  const handleClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    props.onClick?.(e)
    timerRef.current = window.setTimeout(() => {
      setShowLoader(true)
    }, 150)
  }
  
    return (
      <Link 
        {...props} 
        onClick={handleClick}
        disabled={showLoader} 
        className={` ${props.className ?? ""}`}
      >
        {props.children}
        {showLoader && <Loader2 className="ml-2 h-4 w-4 animate-spin" />}
      </Link>
    )
  }