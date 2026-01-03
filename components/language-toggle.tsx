"use client";

import * as React from "react";
import { Globe } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

import { useTranslation } from "@/components/language-provider";

export function LanguageToggle() {
    const { language, setLanguage, t } = useTranslation();
    const [mounted, setMounted] = React.useState(false);

    React.useEffect(() => {
        setMounted(true);
    }, []);

    if (!mounted) {
        return (
            <Button variant="ghost" size="icon" className="relative">
                <Globe className="h-[1.2rem] w-[1.2rem]" />
                <span className="sr-only">{t("nav.toggleLanguage")}</span>
            </Button>
        );
    }

    return (
        <DropdownMenu>
            <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon" className="relative">
                    <Globe className="h-[1.2rem] w-[1.2rem]" />
                    <span className="absolute -bottom-1 -right-1 text-[8px] font-bold bg-background border rounded px-0.5">
                        {language.toUpperCase()}
                    </span>
                    <span className="sr-only">{t("nav.toggleLanguage")}</span>
                </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
                <DropdownMenuItem onClick={() => setLanguage("en")}>
                    English (EN)
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => setLanguage("de")}>
                    Deutsch (DE)
                </DropdownMenuItem>
            </DropdownMenuContent>
        </DropdownMenu>
    );
}
