class ApiFeatures{
    constructor(query,queryString){
        this.query=query;
        this.queryString=queryString;
    }

    filter(){

        const filter={...this.queryString};

        const excludedFields=[
            "page",
            "limit",
            "sort",
            "search"
        ];

        excludedFields.forEach(
            field=>delete filter[field]
        )

        for(const [key,value] of Object.entries(filter)){
            if(key.includes("[")){
            const cleaned=key.replace("]","");
            const [field,operator]=cleaned.split("[");

            filter[field]={
                [`$${operator}`]:Number(value)
            }

            delete filter[key];
            }
        }

        this.query=this.query.find(filter);

        return this;
    }

    search(field){
        if(this.queryString.search){
            this.query=this.query.find({
                [field]:{
                    $regex:this.queryString.search,
                    $options:'i'
                }
            })
        }
        return this;
    }

    sort(){
        if(this.queryString.sort){
            this.query=this.query.sort(this.queryString.sort);
        }else{
            this.query=this.query.sort("-createdAt");
        }

        return this;
    }
    paginate(){
        const page=this.queryString.page || 1;
        const limit=this.queryString.limit || 3;

        const skip=(page-1)*limit;

        this.query=this.query.skip(skip).limit(limit);

        return this;
    }

    
}

module.exports={ApiFeatures};