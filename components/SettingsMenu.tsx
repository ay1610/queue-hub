import React from "react";
import { Menubar, MenubarMenu, MenubarTrigger, MenubarContent } from "@/components/ui/menubar";
import { Drawer } from "vaul";
import { useMediaQuery } from "@/hooks/useMediaQuery";
import { Settings } from "lucide-react";
import { ThemeToggleButton } from "./theme-toggle-button";
import { RegionSelect } from "./RegionSelect";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "./ui/tooltip";
import styles from "@/components/chrome/chrome.module.css";

/** Region and theme, the two settings. Same fields in the sheet (phones) and the menu (desktop). */
function SettingsFields() {
    return (
        <div className="flex w-full flex-col gap-5">
            <div className="flex flex-col gap-2">
                <span className={styles.labelSm}>Region</span>
                <TooltipProvider>
                    <Tooltip>
                        <TooltipTrigger asChild>
                            <div>
                                <RegionSelect />
                            </div>
                        </TooltipTrigger>
                        <TooltipContent>
                            <p>Select your region to see local streaming providers</p>
                        </TooltipContent>
                    </Tooltip>
                </TooltipProvider>
            </div>
            <div className="flex flex-col gap-2">
                <span className={styles.labelSm}>Theme</span>
                <ThemeToggleButton />
            </div>
        </div>
    );
}

export function SettingsMenu() {
    const isMobile = useMediaQuery("(max-width: 640px)");
    const [isOpen, setIsOpen] = React.useState(false);

    if (isMobile) {
        return (
            <Drawer.Root open={isOpen} onOpenChange={setIsOpen} autoFocus>
                <Drawer.Trigger asChild>
                    <button type="button" className={`${styles.label} ${styles.drawerLink} w-full gap-3 bg-transparent`}>
                        <Settings className="h-5 w-5" aria-hidden /> Settings
                    </button>
                </Drawer.Trigger>
                <Drawer.Portal>
                    <Drawer.Overlay className={styles.overlay} style={{ zIndex: 101 }} />
                    <Drawer.Content className={`${styles.scope} ${styles.sheet}`} aria-describedby="settings-drawer-desc">
                        <Drawer.Title className={styles.panelTitle}>Settings</Drawer.Title>
                        <Drawer.Description id="settings-drawer-desc" className="sr-only">
                            Choose your region and theme.
                        </Drawer.Description>
                        <SettingsFields />
                    </Drawer.Content>
                </Drawer.Portal>
            </Drawer.Root>
        );
    }

    return (
        <Menubar className="h-10 rounded-none border-0 bg-transparent p-0 shadow-none">
            <MenubarMenu value={isOpen ? "settings" : ""}>
                <MenubarTrigger
                    className={`${styles.iconButton} rounded-none p-0`}
                    aria-label="Settings"
                >
                    <Settings className="h-5 w-5" aria-hidden />
                </MenubarTrigger>
                <MenubarContent
                    align="end"
                    className={`${styles.scope} ${styles.popover} w-72 rounded-none shadow-none`}
                >
                    <div className="flex flex-col gap-4">
                        <div className={styles.panelTitle}>Settings</div>
                        <SettingsFields />
                    </div>
                </MenubarContent>
            </MenubarMenu>
        </Menubar>
    );
}
