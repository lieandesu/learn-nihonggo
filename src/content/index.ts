import type { Item, Lesson, Shop } from "../types";
import askThePrice from "./ask-the-price.json";
import stage1 from "./stage1.json";
import { elementaryItems, elementaryLessons } from "./elementary";
import { foundationItems, foundationLessons } from "./foundations";

export const lessons: Lesson[] = [...stage1.lessons, ...foundationLessons, ...elementaryLessons];
export const items: Item[] = [...stage1.items, ...foundationItems, ...elementaryItems];
export const { version: stage1Version, status: stage1Status } = stage1;
export const shop: Shop = askThePrice;

export const reviewedIds = new Set([...items, shop.ask, ...shop.prices].filter(i => i.reviewed).map(i => i.id));
