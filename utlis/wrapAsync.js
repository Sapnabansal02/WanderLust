module.exports = (fn) =>{
    return (req,res,next) =>{
        fn(req,res,next).catch(next);
    };
};
//wrapasync function take a function as argument and return a function 
// to handle error which is a better way than try catch method.