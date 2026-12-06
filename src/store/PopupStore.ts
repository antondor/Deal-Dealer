import { makeAutoObservable } from 'mobx';

export type PopupType = 'success' | 'warning' | 'danger' | 'info';

export interface PopupMessage {
    id: number;
    title: string;
    description?: string;
    type: PopupType;
}

class PopupStore {
    current: PopupMessage | null = null;
    private timer: ReturnType<typeof setTimeout> | null = null;
    private counter = 0;

    constructor() {
        makeAutoObservable(this);
    }

    show(options: {
        message: string;
        description?: string;
        type?: PopupType;
        duration?: number;
    }): void {
        if (this.timer) {
            clearTimeout(this.timer);
            this.timer = null;
        }

        const id = ++this.counter;
        this.current = {
            id,
            title: options.message,
            description: options.description,
            type: options.type ?? 'info',
        };

        const duration = options.duration ?? 2800;
        this.timer = setTimeout(() => {
            this.hide(id);
        }, duration);
    }

    hide(id?: number): void {
        if (id !== undefined && this.current?.id !== id) {
            return;
        }
        if (this.timer) {
            clearTimeout(this.timer);
            this.timer = null;
        }
        this.current = null;
    }
}

export const popupStore = new PopupStore();

export function showPopup(options: {
    message: string;
    description?: string;
    type?: PopupType;
    duration?: number;
}): void {
    popupStore.show(options);
}
