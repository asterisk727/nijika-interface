import { Nijika } from "./wasm/nijika.js";
import * as fs from "fs/promises";
import path from 'path';

async function convertBlob(blob: Blob): Promise<Buffer> {
    const arrayBuffer = await blob.arrayBuffer();
    return Buffer.from(arrayBuffer);
}  

async function main() {
    const wasmBuffer = await fs.readFile("./wasm/nijika.wasm");

    const wasmArrayBuffer = wasmBuffer.buffer.slice(
        wasmBuffer.byteOffset,
        wasmBuffer.byteOffset + wasmBuffer.byteLength
    );

    const nijika = new Nijika(wasmArrayBuffer);
    await nijika.loaded;

    const awbBuffer = await fs.readFile("./file/in/chu.awb");
    const acbBuffer = await fs.readFile("./file/in/chu.acb");

    const awbArray = awbBuffer.buffer.slice(
        awbBuffer.byteOffset,
        awbBuffer.byteOffset + awbBuffer.byteLength
    );

    const acbArray = acbBuffer.buffer.slice(
        acbBuffer.byteOffset,
        acbBuffer.byteOffset + acbBuffer.byteLength
    );

    const awb = nijika.awb(awbArray, acbArray);

    if (awb) {
        const trackList = awb.trackList();
        for (let track = 0; track < trackList.length; track++) {
            const trackName = trackList[track];
            const blob = awb.get(track);
            if (blob) {
                const buffer = await convertBlob(blob);
                const ext = blob.type ? blob.type.split("/")[1] : "bin";

                const filename = path.join("./file/out", `${track}_${trackName}.${ext}`);
                await fs.mkdir(path.dirname(filename), { recursive: true });
                await fs.writeFile(filename, buffer);
            
                console.log(`Saved track ${track}: ${filename}`);
            }
        }
    }
}

main().catch(console.error);