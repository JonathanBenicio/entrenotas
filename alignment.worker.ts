import {
  align,
  type AlignmentRequest,
  type AlignmentResponse,
} from "./alignment.ts";
const send = (message: AlignmentResponse) => self.postMessage(message);
self.onmessage = ({ data }: MessageEvent<AlignmentRequest>) => {
  try {
    send({ times: align(data) });
  } catch (error) {
    send({ error: error instanceof Error ? error.message : String(error) });
  }
};
