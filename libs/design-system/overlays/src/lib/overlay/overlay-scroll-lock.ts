export class OverlayScrollLock {
    private count = 0;
    private previousBodyOverflow = "";

    lock(document: Document): void {
        if (this.count === 0) {
            this.previousBodyOverflow = document.body.style.overflow;
            document.body.style.overflow = "hidden";
        }
        this.count += 1;
    }

    unlock(document: Document): void {
        this.count = Math.max(0, this.count - 1);
        if (this.count === 0) {
            document.body.style.overflow = this.previousBodyOverflow;
        }
    }
}
