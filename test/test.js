function errorhandle(any){
    let test={
        name:"uki"
    }
    for(let [keys,values] of Object.entries(any)){
        Object.assign(test,{[keys]:values})
    }
    return test
}
console.log(errorhandle({
    age:10,
    type:"human",
}))

