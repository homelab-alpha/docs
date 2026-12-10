---
title: "Markdown Code Blocks: Syntax Highlighting and Customization"
description:
  "Learn how to use Markdown's code block features, including syntax
  highlighting with Chroma and customization options."
url: "back-to-basics/markdown/code-blocks"
lastmod: "2026-12-10T11:16:41+00:00"
aliases: ""
icon: "code_blocks"

params:
  author:
    name: "Homelab-Alpha"
    email: ""

categories:
  - Back to Basics
series:
  - Markdown
tags:
  - Markdown
  - Code Blocks
  - Syntax Highlighting
  - Chroma
keywords:
  - Markdown
  - Code Blocks
  - Syntax Highlighting
  - Chroma

weight: 2501

toc: true
---

## Syntax Highlighting

Hugo's built-in syntax highlighter, [Chroma], highlights code blocks when the
site is built, in the GitHub Light and GitHub Dark colors.

## code fences - `bash`

Syntax:

````plaintext
```bash
curl -X POST -is "http://localhost:4242/create-checkout-session" -d ""
```
````

Output:

```bash
curl -X POST -is "http://localhost:4242/create-checkout-session" -d ""
```

## code fences - `JavaScript`

Syntax:

````plaintext
```JavaScript {linenos=inline,linenostart=19,hl_lines=[1,"4-5"],anchorlinenos=true}
function foo(bar) {
  var a = 42,
    b = "Prism";
  return a + bar(b);
}
```
````

Output:

```JavaScript {linenos=inline,linenostart=19,hl_lines=[1,"4-5"],anchorlinenos=true}
function foo(bar) {
  var a = 42,
    b = "Prism";
  return a + bar(b);
}
```

## code fences - `html`

Syntax:

````plaintext
```html
<html>
  <head>
    <title>Buy cool new product</title>
  </head>
  <body>
    <!-- Use action="/create-checkout-session.php" if your server is PHP based. -->
    <form action="/create-checkout-session" method="POST">
      <button type="submit">Checkout</button>
    </form>
  </body>
</html>
```
````

Output:

```html
<html>
  <head>
    <title>Buy cool new product</title>
  </head>
  <body>
    <!-- Use action="/create-checkout-session.php" if your server is PHP based. -->
    <form action="/create-checkout-session" method="POST">
      <button type="submit">Checkout</button>
    </form>
  </body>
</html>
```

## code fences - `swift`

Syntax:

````plaintext
```swift
let cardParams = STPCardParams()
cardParams.name = "Jenny Rosen"
cardParams.number = "4242424242424242"
cardParams.expMonth = 12
cardParams.expYear = 18
cardParams.cvc = "424"

let sourceParams = STPSourceParams.cardParams(withCard: cardParams)
STPAPIClient.shared.createSource(with: sourceParams) { (source, error) in
    if let s = source, s.flow == .none && s.status == .chargeable {
        self.createBackendChargeWithSourceID(s.stripeID)
    }
}
```
````

Output:

```swift
let cardParams = STPCardParams()
cardParams.name = "Jenny Rosen"
cardParams.number = "4242424242424242"
cardParams.expMonth = 12
cardParams.expYear = 18
cardParams.cvc = "424"

let sourceParams = STPSourceParams.cardParams(withCard: cardParams)
STPAPIClient.shared.createSource(with: sourceParams) { (source, error) in
    if let s = source, s.flow == .none && s.status == .chargeable {
        self.createBackendChargeWithSourceID(s.stripeID)
    }
}
```

## code fences - `treeview`

Syntax:

````plaintext
```treeview
├── fonts/
├── images/
├── js/
│   ├── vendor/
│   ├── app.js
│   └── index.js
├── lambda/
└── scss/
    ├── common/
    ├── components/
    ├── layouts/
    ├── vendor/
    └── app.scss
```
````

Output:

```treeview
├── fonts/
├── images/
├── js/
│   ├── vendor/
│   ├── app.js
│   └── index.js
├── lambda/
└── scss/
    ├── common/
    ├── components/
    ├── layouts/
    ├── vendor/
    └── app.scss
```

## code fences - `go`

A fence can also show line numbers and highlight lines. `linenos` turns on the
line numbers, `linenostart` sets the first number, and `hl_lines` lists the
lines to highlight, counted from the first line of the block.

Syntax:

````plaintext
```go {linenos=table,hl_lines=["14-23",31]}
package main

import (
	"net/http"
	"os"

	"github.com/labstack/echo"
	"github.com/labstack/echo/middleware"
	"github.com/stripe/stripe-go/v72"
	"github.com/stripe/stripe-go/v72/checkout/session"
)

// This example sets up an endpoint using the Echo framework.
func main() {
	stripe.Key = os.Getenv("STRIPE_SECRET_KEY")

	e := echo.New()
	e.Use(middleware.Logger())
	e.Use(middleware.Recover())

	e.POST("/create-checkout-session", createCheckoutSession)

	e.Logger.Fatal(e.Start("localhost:4242"))
}

func createCheckoutSession(c echo.Context) error {
	params := &stripe.CheckoutSessionParams{
		Mode:       stripe.String(string(stripe.CheckoutSessionModePayment)),
		SuccessURL: stripe.String("http://localhost:4242/success"),
		CancelURL:  stripe.String("http://localhost:4242/cancel"),
	}

	s, err := session.New(params)
	if err != nil {
		return err
	}

	return c.Redirect(http.StatusSeeOther, s.URL)
}
```
````

Output:

```go {linenos=table,hl_lines=["14-23",31]}
package main

import (
	"net/http"
	"os"

	"github.com/labstack/echo"
	"github.com/labstack/echo/middleware"
	"github.com/stripe/stripe-go/v72"
	"github.com/stripe/stripe-go/v72/checkout/session"
)

// This example sets up an endpoint using the Echo framework.
func main() {
	stripe.Key = os.Getenv("STRIPE_SECRET_KEY")

	e := echo.New()
	e.Use(middleware.Logger())
	e.Use(middleware.Recover())

	e.POST("/create-checkout-session", createCheckoutSession)

	e.Logger.Fatal(e.Start("localhost:4242"))
}

func createCheckoutSession(c echo.Context) error {
	params := &stripe.CheckoutSessionParams{
		Mode:       stripe.String(string(stripe.CheckoutSessionModePayment)),
		SuccessURL: stripe.String("http://localhost:4242/success"),
		CancelURL:  stripe.String("http://localhost:4242/cancel"),
	}

	s, err := session.New(params)
	if err != nil {
		return err
	}

	return c.Redirect(http.StatusSeeOther, s.URL)
}
```

[Chroma]: https://github.com/alecthomas/chroma
