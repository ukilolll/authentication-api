function obj_assign<T extends object , U extends object>(target: T, source: U): asserts target is   T & U{
    Object.assign(target, source);
}
//extends(interface) !== &(type)
type amount =string | number
type wtf = string & number

interface role{
    user:{rank:number},
    admin? :{rank:number},
    //[key:string]:any
}
interface com extends role{
    system:{rank:number},
}


let role_infromation_og:role={
    user:{
        rank:1
    },
    admin:{
        rank:2
    }
}
obj_assign(role_infromation_og,{system:{rank:3}})

console.log(role_infromation_og.system)

function test<T,F>(any:T,to:F){
    return [any,to]
}

console.log(test({name:"uki"},"lol"))

try{
    if(!role_infromation_og)
    if(!role_infromation_og.test)
        console.log("can doo")
}catch(err){
    console.log(err)
}