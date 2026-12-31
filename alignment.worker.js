import { align } from "./alignment.js";
self.onmessage = ({ data }) => {
  try {
    self.postMessage({ times: align(data) });
  } catch (error) {
    self.postMessage({ error: error.message });
  }
};
