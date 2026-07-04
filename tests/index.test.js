/**
 * Unit tests for assets/script/index.js
 *
 * index.js defines global jQuery-based functions with no existing test
 * coverage. These tests load jQuery into the jsdom global scope, stub
 * $.ajax so no real network requests are made, and exercise each function.
 */

let indexModule;
let ajaxCalls;

function loadIndex() {
  jest.resetModules();
  ajaxCalls = [];

  const jquery = require("jquery");
  global.$ = global.jQuery = jquery;

  // Stub $.ajax: record the request and expose a chainable `.done`.
  jquery.ajax = jest.fn((options) => {
    const call = { options, doneCallbacks: [] };
    ajaxCalls.push(call);
    return {
      done(cb) {
        call.doneCallbacks.push(cb);
        return this;
      },
    };
  });

  document.body.innerHTML = "";
  indexModule = require("../assets/script/index.js");
}

beforeEach(() => {
  loadIndex();
});

describe("create_products_section", () => {
  const sampleData = [
    {
      title: "Razor A",
      image: { src: "http://example.com/a.jpg" },
      variants: [{ price: "11.25" }],
    },
    {
      title: "Razor B",
      image: { src: "http://example.com/b.jpg" },
      variants: [{ price: "5.63" }],
    },
  ];

  test("appends a Products section to the body", () => {
    indexModule.create_products_section(sampleData);

    const sections = document.querySelectorAll("body > section.container-fluid");
    expect(sections).toHaveLength(1);
    expect(document.querySelector("section h2").textContent).toBe("Products");
  });

  test("renders one product container per data item", () => {
    indexModule.create_products_section(sampleData);

    const containers = document.querySelectorAll("section .col-sm-4");
    expect(containers).toHaveLength(sampleData.length);
  });

  test("renders product image, title, price and buy button", () => {
    indexModule.create_products_section(sampleData);

    const firstContainer = document.querySelectorAll("section .col-sm-4")[0];
    const img = firstContainer.querySelector("img");
    expect(img.getAttribute("src")).toBe(sampleData[0].image.src);
    expect(img.getAttribute("alt")).toBe("Image Not Available");

    expect(firstContainer.textContent).toContain("Razor A");
    expect(firstContainer.textContent).toContain("$11.25");

    const button = firstContainer.querySelector("button.btn.btn-primary.btn-block");
    expect(button).not.toBeNull();
    expect(button.textContent).toBe("Buy");
    expect(button.getAttribute("onclick")).toBe(
      "create_order('Razor A','11.25')"
    );
  });

  test("handles an empty product list without error", () => {
    indexModule.create_products_section([]);

    expect(document.querySelectorAll("section .col-sm-4")).toHaveLength(0);
    expect(document.querySelector("section h2").textContent).toBe("Products");
  });
});

describe("getProducts", () => {
  test("requests the products endpoint via GET", () => {
    // The document-ready handler may have already fired one call; ignore it.
    ajaxCalls.length = 0;
    indexModule.getProducts();

    expect(ajaxCalls).toHaveLength(1);
    expect(ajaxCalls[0].options.url).toBe("/products/products.json");
    expect(ajaxCalls[0].options.type).toBe("GET");
  });

  test("renders products returned by the request", () => {
    ajaxCalls.length = 0;
    indexModule.getProducts();

    const results = {
      products: [
        {
          title: "Razor C",
          image: { src: "http://example.com/c.jpg" },
          variants: [{ price: "16.88" }],
        },
      ],
    };
    ajaxCalls[0].doneCallbacks.forEach((cb) => cb(results));

    const containers = document.querySelectorAll("section .col-sm-4");
    expect(containers).toHaveLength(1);
    expect(containers[0].textContent).toContain("Razor C");
    expect(containers[0].textContent).toContain("$16.88");
  });
});

describe("create_order", () => {
  test("posts a draft order with the given title and price", () => {
    ajaxCalls.length = 0;
    indexModule.create_order("Razor A", "11.25");

    expect(ajaxCalls).toHaveLength(1);
    const { options } = ajaxCalls[0];
    expect(options.url).toBe("/products/draft_order");
    expect(options.type).toBe("post");

    const payload = JSON.parse(options.data.data);
    expect(payload.draft_order.line_items).toHaveLength(1);
    expect(payload.draft_order.line_items[0]).toEqual({
      title: "Razor A",
      price: "11.25",
      quantity: 1,
    });
  });
});
