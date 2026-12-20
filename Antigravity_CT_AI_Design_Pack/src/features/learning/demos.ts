import type {Skill} from './catalog';
type Demo={prompt:string;choices:[string,string];correct:number;why:string};
export const DEMOS:Record<Skill,Demo>={
 Steps:{prompt:'You want to read a book. What should come first?',choices:['Open the book','Read the last page'],correct:0,why:'Opening it first makes reading possible. Look for steps that depend on earlier steps.'},
 Space:{prompt:'A toy is one square to your right. Which arrow gets you there?',choices:['← Left','→ Right'],correct:1,why:'One right arrow moves you one square in that direction. Positions and directions help you plan.'},
 Test:{prompt:'Two paper bridges are different lengths. To compare strength, what could you do?',choices:['Test each with the same small load','Give each a different load straight away'],correct:0,why:'Using the same load makes the comparison more useful. Change something, test, and look at the result.'},
 Groups:{prompt:'A box is labelled “round things”. Which fits?',choices:['A square card','A ball'],correct:1,why:'A ball is round. Read the group rule before choosing an object.'},
 Patterns:{prompt:'Circle, triangle, circle, triangle, … What comes next?',choices:['Circle','Triangle'],correct:0,why:'Circle and triangle form a repeating unit. Spot the unit and use it again.'},
 Rules:{prompt:'The rule is: if the bell rings, wave. The bell rings. What now?',choices:['Stay still','Wave'],correct:1,why:'The condition happened, so the matching action is wave. A rule links a situation to an action.'},
 Systems:{prompt:'A torch has its switch on and a working battery. What is its output?',choices:['Light','The battery'],correct:0,why:'Light is the output. The battery provides energy and the switch controls the circuit.'},
 Safety:{prompt:'An online stranger asks for your password. Which choice is safer?',choices:['Share the password','Keep it private and ask for help'],correct:1,why:'Passwords protect access to accounts. A trusted adult can help with requests that feel unsafe.'},
 Evidence:{prompt:'Someone says the library is closed. What could you check?',choices:['A message from the library','The colour of the message'],correct:0,why:'A message from the library can be relevant evidence. A colour tells us nothing about the claim.'},
 Planning:{prompt:'You have 8 pretend coins. One item costs 5 and another costs 4. Can you buy both?',choices:['Yes','No'],correct:1,why:'5 + 4 = 9, more than 8. Check a plan against the resources you have.'},
 Codes:{prompt:'In our code, 1 means filled and 0 means empty. Which matches 10?',choices:['■ □','□ ■'],correct:0,why:'The first square is filled and the second is empty. Read the symbols in order.'},
 Data:{prompt:'A tally has 3 apples and 5 pears. Which bar should be taller on the same scale?',choices:['Apples','Pears'],correct:1,why:'Five is more than three. Compare the values using the same scale.'}
};
