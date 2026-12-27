import type {Card,Course,Lesson,Review,State} from '../src/types';
type Place={lesson:Lesson;step:number};
export type WordEntry=Place&{card:Card;places:Place[]};
export function searchKey(text:string):string;
export function vocabulary(course:Course,state:State):{all:WordEntry[];mine:WordEntry[]};
export function needsReview(review?:Review,now?:number):boolean;
export function dailyCards<T extends Pick<Card,"id"|"kind">>(cards:T[],reviews:State['reviews'],now?:number):T[];
