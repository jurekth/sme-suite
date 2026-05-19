import { BadgeAtomEditor } from "./badge-atom-editor";
import { ButtonAtomEditor } from "./button-atom-editor";
import { CardsAtomEditor } from "./cards-atom-editor";
import { DividerAtomEditor } from "./divider-atom-editor";
import { GalleryAtomEditor } from "./gallery-atom-editor";
import { ImageAtomEditor } from "./image-atom-editor";
import { IconAtomEditor } from "./icon-atom-editor";
import { LinkAtomEditor } from "./link-atom-editor";
import { LogoAtomEditor } from "./logo-atom-editor";
import { TestimonialsAtomEditor } from "./testimonials-atom-editor";
import { TextAtomEditor } from "./text-atom-editor";
import type { AtomEditorRegistry } from "./types";
import { VideoAtomEditor } from "./video-atom-editor";

export const atomEditorRegistry = {
    badge: BadgeAtomEditor,
    button: ButtonAtomEditor,
    cards: CardsAtomEditor,
    divider: DividerAtomEditor,
    gallery: GalleryAtomEditor,
    icon: IconAtomEditor,
    image: ImageAtomEditor,
    link: LinkAtomEditor,
    logo: LogoAtomEditor,
    testimonials: TestimonialsAtomEditor,
    text: TextAtomEditor,
    video: VideoAtomEditor,
} satisfies AtomEditorRegistry;
