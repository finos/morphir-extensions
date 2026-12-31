module Acme.Orders.Prices exposing (Line, Rounding(..), lineTotal, round2)

{-| Prices of order lines.
-}


{-| A line of an order.
-}
type alias Line =
    { sku : String, qty : Int, price : Float }


type Rounding
    = Up
    | Down


type Step
    = Step Int


tax : Float
tax =
    0.25


{-| The price of a line with the tax.
-}
lineTotal : Line -> Float
lineTotal line =
    toFloat line.qty * line.price * (1 + tax)


{-| Rounds to a number of steps.
-}
round2 : Rounding -> Float -> Int
round2 rounding amount =
    let
        step =
            case rounding of
                Up ->
                    Step 1

                Down ->
                    Step 0
    in
    floor amount + stepSize step


stepSize : Step -> Int
stepSize step =
    case step of
        Step n ->
            n
