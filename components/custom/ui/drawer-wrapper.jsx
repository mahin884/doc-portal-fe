"use client";

import {
  Drawer,
  DrawerContent,
  DrawerHeader,
  DrawerTitle,
  DrawerDescription,
  DrawerFooter,
} from "@/components/ui/drawer";
import { cn } from "@/lib/utils";

export function DrawerWrapper({
  open,
  onOpenChange,
  title,
  description,
  children,
  footer,
  className,
  headerClassName,
  contentClassName,
  footerClassName,
  innerClassName,
  hideHeader = false,
  hideTitle = false,
  hideDescription = false,
  shouldScaleBackground = true,
  ...props
}) {
  return (
    <Drawer open={open} onOpenChange={onOpenChange} shouldScaleBackground={shouldScaleBackground} {...props}>
      <DrawerContent className={cn("gap-0", contentClassName, className)}>
        {!hideHeader && (
          <DrawerHeader className={cn("border-b pb-4 px-4 pt-4", headerClassName)}>
            <DrawerTitle className={hideTitle ? "sr-only" : ""}>{title || "Drawer"}</DrawerTitle>
            <DrawerDescription className={hideDescription ? "sr-only" : ""}>
              {description || "Drawer content"}
            </DrawerDescription>
          </DrawerHeader>
        )}

        <div className={cn("flex-1 p-4 overflow-y-auto", innerClassName)}>{children}</div>

        {footer && (
          <DrawerFooter className={cn("border-t pt-4 px-4 pb-4", footerClassName)}>
            {footer}
          </DrawerFooter>
        )}
      </DrawerContent>
    </Drawer>
  );
}

export default DrawerWrapper;


