import { HttpClient } from "@angular/common/http";
import { Service, inject } from "@angular/core";
import { parseAppChannelMap, serializeAppChannelMap } from "@interop/interop";
import type { AppChannelSelection } from "@interop/interop";
import { firstValueFrom } from "rxjs";

@Service()
export class AppChannelPersistence {
    private readonly http = inject(HttpClient);

    async load(): Promise<ReadonlyMap<string, AppChannelSelection>> {
        const payload = await firstValueFrom(
            this.http.get<unknown>("/api/me/app-channels"),
        );
        return parseAppChannelMap(payload);
    }

    async save(
        channels: ReadonlyMap<string, AppChannelSelection>,
    ): Promise<void> {
        await firstValueFrom(
            this.http.put<unknown>(
                "/api/me/app-channels",
                serializeAppChannelMap(channels),
            ),
        );
    }
}
