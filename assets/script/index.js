/****************************************** Main ******************************************/
const URL = "https://gointegrations-devtest.myshopify.com" 

$(document).ready(function(){
      getProducts()
});

function getProducts()
{
  $.ajax({
        url: "/products/products.json",
        datatype:"json",
        type:"GET",
        headers:{"Access-Control-Allow-Origin": "*"}
    }).done(function(results) {

        if (!results || !Array.isArray(results.products)) {
            console.error("getProducts: unexpected response, expected a products array", results);
            return;
        }
        create_products_section(results.products)
    }).fail(function(jqXHR, textStatus, errorThrown) {
        console.error("getProducts request failed:", textStatus, errorThrown, jqXHR && jqXHR.status);
    });
}
/* list of products */
function create_products_section(data) {
    
    var $section = $("<section />",{class:"container-fluid"});
    var $title = $("<h2/>",{text: "Products", align:"center"});
    var $row = $("<div />", { class: "row" });
    

    var products = data.map(function (product, index) {
        var $container = $("<div/>",{class:"col-sm-4"});

        var imageSrc = product && product.image ? product.image.src : undefined;
        var $img = $("<img />", {   src: imageSrc || "", 
                                    alt:"Image Not Available", 
                                    width:"100%",
                                    height:"300px"
                                });

        var title = product && product.title ? product.title : "Untitled product";
        var $product_title = $("<div/>", { text: title });

        var variant = product && Array.isArray(product.variants) ? product.variants[0] : undefined;
        if (!variant) {
            console.warn("create_products_section: product has no variants, skipping price/buy button", product);
        }
        var price = variant ? variant.price : undefined;
        var price_text = price !== undefined && price !== null ? "$" + price : "Price unavailable";
        var $price_container = $("<div/>",{text: price_text});
        var parameter = title + "','" + (price !== undefined && price !== null ? price : "");

        var $buy_button = $("<button />",{
                                            class: "btn btn-primary btn-block", 
                                            text:"Buy",
                                            onClick: "create_order('" + parameter +"')"
                                        })
        $container.append([$img, $product_title, $price_container, $buy_button]);
        return $container;
    });
    $section.append([$title, $row])
    $section.append(products)
    $("body").append($section)
}

function create_order(title, price)
{
    console.log(title)
    console.log(price)

    var draft_order = { "draft_order": {
                        "line_items": [
                            {
                                "title": title,
                                "price": price,
                                "quantity": 1
                            }
                        ]
                    }
                }

    console.log("sending",draft_order)
    $.ajax({
        url: "/products/draft_order",
        datatype:"json",
        type:"post",
        data: {data:JSON.stringify(draft_order)},
        headers:{"Access-Control-Allow-Origin": "*"}
    }).done(function(results) {

        console.log("received",results)
    }).fail(function(jqXHR, textStatus, errorThrown) {
        console.error("create_order request failed:", textStatus, errorThrown, jqXHR && jqXHR.status);
    });
}
