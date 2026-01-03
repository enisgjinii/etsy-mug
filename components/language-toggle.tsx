"use client";

import * as React from "react";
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
                <span className="text-xl">🇺🇸</span>
                <span className="sr-only">{t("nav.toggleLanguage")}</span>
            </Button>
        );
    }

    const flags = {
        en: "🇺🇸",
        de: "🇩🇪",
    };

    return (
        <DropdownMenu>
            <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon" className="relative hover:bg-accent/50 rounded-full transition-colors">
                    <span className="text-xl">{flags[language as keyof typeof flags]}</span>
                    <span className="sr-only">{t("nav.toggleLanguage")}</span>
                </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="min-w-[140px]">
                <DropdownMenuItem onClick={() => setLanguage("en")} className="gap-2 cursor-pointer">
                    <span className="text-lg">🇺🇸</span>
                    <span className="font-medium">English (EN)</span>
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => setLanguage("de")} className="gap-2 cursor-pointer">
                    <span className="text-lg">🇩🇪</span>
                    <span className="font-medium">Deutsch (DE)</span>
                </DropdownMenuItem>
            </DropdownMenuContent>
        </DropdownMenu>
    );
}
