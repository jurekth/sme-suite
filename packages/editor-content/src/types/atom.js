import { BadgeAtom, } from '../atoms/BadgeAtom';
import { ButtonAtom, } from '../atoms/ButtonAtom';
import { DividerAtom, } from '../atoms/DividerAtom';
import { ImageAtom, } from '../atoms/ImageAtom';
import { IconAtom, } from '../atoms/IconAtom';
import { LinkAtom, } from '../atoms/LinkAtom';
import { LogoAtom, } from '../atoms/LogoAtom';
import { TextAtom, } from '../atoms/TextAtom';
import { VideoAtom, } from '../atoms/VideoAtom';
import { DEFAULT_ICON_NAME } from '../atoms/iconify';
function defineAtomEntry(entry) {
    return entry;
}
export const atomRegistry = {
    badge: defineAtomEntry({
        component: BadgeAtom,
        defaultProps: {
            label: 'New',
            variant: 'accent',
            size: 'md',
        },
        label: 'Badge',
    }),
    text: defineAtomEntry({
        component: TextAtom,
        defaultProps: {
            content: 'Text',
            as: 'paragraph',
            size: 'Base',
            pretty: true,
        },
        label: 'Text',
    }),
    button: defineAtomEntry({
        component: ButtonAtom,
        defaultProps: {
            label: 'Get started',
            variant: 'primary',
            size: 'md',
            disabled: false,
            linkType: 'url',
            href: '',
            openInNewTab: false,
        },
        label: 'Button',
    }),
    divider: defineAtomEntry({
        component: DividerAtom,
        defaultProps: {
            orientation: 'horizontal',
            variant: 'solid',
            thickness: 'thin',
            color: 'default',
            length: 'full',
            spacing: 'md',
        },
        label: 'Divider',
    }),
    link: defineAtomEntry({
        component: LinkAtom,
        defaultProps: {
            label: 'Learn more',
            linkType: 'url',
            href: '#',
            variant: 'default',
            size: 'md',
            openInNewTab: false,
        },
        label: 'Link',
    }),
    image: defineAtomEntry({
        component: ImageAtom,
        defaultProps: {
            alt: 'Placeholder image',
            aspectRatio: '4/3',
            objectFit: 'cover',
            rounded: 'lg',
            width: 'full',
        },
        label: 'Image',
    }),
    icon: defineAtomEntry({
        component: IconAtom,
        defaultProps: {
            name: DEFAULT_ICON_NAME,
            size: 'md',
            color: 'default',
            strokeWidth: 2,
        },
        label: 'Icon',
    }),
    video: defineAtomEntry({
        component: VideoAtom,
        defaultProps: {
            videoProvider: 'self-hosted',
            autoplay: false,
            muted: false,
            loop: false,
            showControls: true,
            aspectRatio: '16/9',
            rounded: 'lg',
        },
        label: 'Video',
    }),
    logo: defineAtomEntry({
        component: LogoAtom,
        defaultProps: {
            type: 'Text',
            text: 'Studio North',
            size: 'Base',
            showMark: true,
        },
        label: 'Logo',
    }),
};
function generateAtomId(atomType) {
    return `${atomType}-${crypto.randomUUID()}`;
}
export function createAtom(atomType, options) {
    const entry = atomRegistry[atomType];
    return {
        id: options?.id ?? generateAtomId(atomType),
        type: 'atom',
        atomType,
        parentId: options?.parentId ?? null,
        slotName: options?.slotName ?? null,
        templateKey: options?.templateKey ?? null,
        props: {
            ...entry.defaultProps,
            ...options?.props,
        },
    };
}
export function getAtomEntry(atomType) {
    return atomRegistry[atomType];
}
