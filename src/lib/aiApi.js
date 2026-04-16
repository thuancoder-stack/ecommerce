import { AI_API_BASE } from "./config";
import { fetchJson } from "./http";

export async function aiChat({ message, products, history }) {
  return fetchJson(`${AI_API_BASE}/api/ai/chat`, {
    method: "POST",
    body: {
      message,
      products,
      history,
    },
  });
}

export async function aiRecommend({ need, products }) {
  return fetchJson(`${AI_API_BASE}/api/ai/recommend`, {
    method: "POST",
    body: {
      need,
      products,
    },
  });
}

export async function aiWriteProduct({ name, category, price, tone }) {
  return fetchJson(`${AI_API_BASE}/api/ai/write-product`, {
    method: "POST",
    body: {
      name,
      category,
      price,
      tone,
    },
  });
}
