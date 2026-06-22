const {ApiFeatures}=require("../../../utils/ApiFeatures");

describe("ApiFeatures",()=>{

    test("ApiFeatures search test",()=>{
        const mockQuery={
            find:jest.fn().mockReturnThis()
        }

        const queryString={
            search:"deepak"
        }

        const features=new ApiFeatures(mockQuery,queryString);

        features.search("name");

        expect(mockQuery.find).toHaveBeenCalledWith({
            name:{
                $regex:"deepak",
                $options:"i"
            }
        })
    })

    test("ApiFeatures empty sort test",()=>{
        const mockQuery={
            sort:jest.fn().mockReturnThis()
        }

        const queryString={};

        const features=new ApiFeatures(mockQuery,queryString);

        features.sort();

        expect(mockQuery.sort).toHaveBeenCalledWith("-createdAt")
    })

    test("ApiFeature custom sort test",()=>{
        const mockQuery={
            sort:jest.fn().mockReturnThis()
        }

        const queryString={
            sort:"name"
        }

        const features=new ApiFeatures(mockQuery,queryString);

        features.sort();

        expect(mockQuery.sort).toHaveBeenCalledWith("name");
    })

    test("ApiFeatures paginate test",()=>{
        const mockQuery={
            limit:jest.fn().mockReturnThis(),
            skip:jest.fn().mockReturnThis()
        }

        const queryString={
            page:5,
            limit:5
        }

        const features=new ApiFeatures(mockQuery,queryString);

        features.paginate();

        expect(mockQuery.limit).toHaveBeenCalledWith(5);
        expect(mockQuery.skip).toHaveBeenCalledWith(20);
    })

    test("ApiFeatures advance filter test",()=>{
        const mockQuery={
            find:jest.fn().mockReturnThis()
        }

        const queryString={
            "age[gte]":20
        }

        const features=new ApiFeatures(mockQuery,queryString);

        features.filter();

        expect(mockQuery.find).toHaveBeenCalledWith({
            age:{
                $gte:20
            }
        })
    })

    test("ApiFeatures multiple advanced filter test",()=>{
        const mockQuery={
            find:jest.fn().mockReturnThis()
        }

        const queryString={
            "age[lte]":30,
            "age[gte]":20
        }

        const features=new ApiFeatures(mockQuery,queryString);

        features.filter();

        expect(mockQuery.find).toHaveBeenCalledWith({
            age:{
                $lte:30
            },
            age:{
                $gte:20
            }
        })
    })

    test("ApiFeatures excluded field test",()=>{
        const mockQuery={
            find:jest.fn().mockReturnThis()
        }

        const queryString={
            page:1,
            limit:10,
            sort:"name"
        }

        const features=new ApiFeatures(mockQuery,queryString);

        features.filter();

        expect(mockQuery.find).toHaveBeenCalledWith({});
    })


})