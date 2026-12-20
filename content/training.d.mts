import type {State,Course,Review,Card} from '../src/types';
export type TrainingItem=Pick<Card,'id'|'lb'|'ru'|'task'|'lessonId'|'kind'|'topic'>&{track?:number;clip?:string;passage?:string;step?:number};
export type Level='new'|'learning'|'weak'|'learned';
export function memory(r?:Review):{streak:number;misses:number;level:Level};
export function available(course:Course,s:State):TrainingItem[];
export function chooseSession(items:TrainingItem[],reviews:State['reviews']):string[];
