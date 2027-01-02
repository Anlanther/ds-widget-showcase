import { AnchorMdx, Story } from "@storybook/addon-docs/blocks";
import { useEffect, useRef, type ComponentType } from "react";
import type { ModuleExport, ModuleExports } from "storybook/internal/types";

interface StoryBlockProps {
    of: ModuleExport;
    meta: ModuleExports;
    inline: boolean;
    autoplay?: boolean;
    height?: string;
}

const StoryBlock = Story as ComponentType<StoryBlockProps>;

export interface StoryCardProps {
    title: string;
    href: string;
    meta: ModuleExports;
    story: ModuleExport;
    tall?: boolean;
    contained?: boolean;
}

export function StoryCard({
    title,
    href,
    meta,
    story,
    tall = false,
    contained = false,
}: StoryCardProps) {
    const previewRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        previewRef.current?.setAttribute("inert", "");
    }, []);

    return (
        <div
            className={
                tall
                    ? "sb-catalog-card sb-catalog-card--tall"
                    : "sb-catalog-card"
            }
        >
            <AnchorMdx href={href} target="_self">
                <div
                    ref={previewRef}
                    className="sb-catalog-card__preview"
                    aria-hidden="true"
                >
                    {contained ? (
                        <StoryBlock
                            of={story}
                            meta={meta}
                            inline={false}
                            height="100%"
                        />
                    ) : (
                        <StoryBlock
                            of={story}
                            meta={meta}
                            inline
                            autoplay={false}
                        />
                    )}
                </div>
                <span className="sb-catalog-card__title">{title}</span>
            </AnchorMdx>
        </div>
    );
}
