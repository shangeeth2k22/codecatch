export const notFound = ( req,res) => {
    res.status(404).json({message : "Route not found"});
}

export const errorHandler = ( err,req,res,next ) =>{
    if(err.type === "entity.parse.failed"){
        return res.status(400).json({message : "Invalid JSON"});
    }

    const status = err.status || 500;

    if(status === 500){
        console.log(err);
        return res.status(500).json({message : "Something went wrong"});
    }

    res.status(status).json({message : err.message});
}