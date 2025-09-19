"use client";

import React from "react";
import cn from "clsx";
import Link from "next/link";
import { Anchor, Button } from "nextra/components";
import { DiscordIcon, GitHubIcon, MenuIcon } from "nextra/icons";
import { setMenu, useMenu } from "nextra-theme-docs";

/**
 * Forked Navbar modeled after nextra-theme-docs Navbar + ClientNavbar.
 * Differences:
 * - Accepts `middleLinks` array to render in the middle (left of search)
 *   without relying on pageMap.
 * - Preserves project/chat icons and optional search on the right.
 */
export default function NextraForkNavbar({
  className,
  logo,
  logoLink = true,
  align = "left",
  projectLink,
  projectIcon,
  chatLink,
  chatIcon,
  middleLinks = [],
  search,
  children,
}) {
  const menu = useMenu();
  const logoClass = cn(
    "x:flex x:items-center",
    align === "left" ? "x:max-md:me-auto" : "x:me-auto"
  );

  const linkClasses = cn(
    "x:text-sm x:contrast-more:text-gray-700 x:contrast-more:dark:text-gray-100 x:whitespace-nowrap",
    "x:text-gray-600 x:hover:text-black x:dark:text-gray-400 x:dark:hover:text-gray-200",
    "x:ring-inset x:transition-colors",
    "x:focus-visible:nextra-focus"
  );

  const finalProjectIcon = projectIcon ?? (
    <GitHubIcon height="24" aria-label="Project repository" />
  );
  const finalChatIcon = chatIcon ?? <DiscordIcon width="24" />;

  return (
    <header className={cn(
      "nextra-navbar x:sticky x:top-0 x:z-30 x:w-full x:bg-transparent x:print:hidden",
      "x:[.nextra-banner:not([class$=hidden])~&]:top-(--nextra-banner-height)",
      "x:max-md:[.nextra-banner:not([class$=hidden])~&]:top-(--nextra-banner-height)"
    )}>
      <div
        className={cn(
          "nextra-navbar-blur",
          "x:absolute x:-z-1 x:size-full",
          "nextra-border x:border-b",
          "x:backdrop-blur-md x:bg-nextra-bg/70"
        )}
      />
      <nav
        style={{ height: "var(--nextra-navbar-height)" }}
        className={cn(
          "x:mx-auto x:flex x:w-full x:max-w-(--nextra-content-width) x:items-center x:gap-4",
          "x:pl-[max(env(safe-area-inset-left),1.5rem)] x:pr-[max(env(safe-area-inset-right),1.5rem)]",
          "x:justify-between x:md:justify-end",
          className
        )}
      >
        {logoLink ? (
          <Link
            href={typeof logoLink === "string" ? logoLink : "/"}
            aria-label="Home page"
            className={cn(
              logoClass,
              "x:transition-opacity x:focus-visible:nextra-focus x:hover:opacity-75"
            )}
          >
            {logo}
          </Link>
        ) : (
          <div className={logoClass}>{logo}</div>
        )}

        {/* Right cluster: links (desktop), search (desktop), icons and button */}
        <div className="x:flex x:items-center x:gap-4 x:ms-auto">
          {/* Nav items (hidden on mobile) */}
          <div className="x:flex x:gap-4 x:overflow-x-auto nextra-scrollbar x:py-1.5 x:max-md:hidden">
            {middleLinks.map((item, idx) => {
              const href = item.href || '#';
              const isExternal = /^https?:\/\//i.test(href);
              const content = item.text || item.title || href;
              return isExternal ? (
                <a
                  key={`${href}-${idx}`}
                  href={href}
                  className={linkClasses}
                  title={item.title}
                  target="_blank"
                  rel="noreferrer"
                >
                  {content}
                </a>
              ) : (
                <Link key={`${href}-${idx}`} href={href} className={linkClasses} title={item.title}>
                  {content}
                </Link>
              );
            })}
          </div>
          {search ? <div className="x:max-md:hidden">{search}</div> : null}
          {projectLink && <Anchor href={projectLink}>{finalProjectIcon}</Anchor>}
          {chatLink && <Anchor href={chatLink}>{finalChatIcon}</Anchor>}
          {children}
          <Button
            aria-label="Menu"
            className="nextra-hamburger x:md:hidden"
            onClick={() => setMenu((prev) => !prev)}
          >
            <MenuIcon height="24" className={menu ? "open" : undefined} />
          </Button>
        </div>
      </nav>
    </header>
  );
}


