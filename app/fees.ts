export function feeFields(c:any){
 if(c.name.includes('말놀이 수업'))return c.child==='하준'?[{key:'speechFee',label:'언어치료 1회',unit:'회'}]:c.child==='도윤'?[{key:'playFee',label:'놀이치료 1회',unit:'회'}]:[{key:'speechFee',label:'언어치료 1회',unit:'회'},{key:'playFee',label:'놀이치료 1회',unit:'회'}];
 if(c.name.includes('영어 회화'))return [{key:'lessonFee',label:'영어 수업 1회',unit:'회'}];
 if(/공부/.test(c.name))return [{key:'tuitionFee',label:'월 지도비',unit:'월'},{key:'bookFee',label:'월 교재비',unit:'월'}];
 return [{key:'lessonFee',label:'수업 1회',unit:'회'}];
}
export function feeTotal(tuition:any,book:any){return Number(tuition||0)+Number(book||0)}
