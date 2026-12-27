export type WritingTask={id:string;kind:'gap'|'reply'|'story'|'write';cue:string;line?:string;lineRu?:string;note?:string;explanation?:string};
export function checkWriting(expected:string,actual:string):{ok:boolean;hint:string;retry?:boolean};
