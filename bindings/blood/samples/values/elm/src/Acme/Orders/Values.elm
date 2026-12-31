module Acme.Orders.Values exposing (..)

{-| The value forms that the Blood extension supports.
-}

import Acme.Orders.Prices as Prices exposing (Line, Rounding(..))


type alias Point =
    { x : Int, y : Int }


type alias Position =
    { y : Int, x : Int }


type alias Labeled a =
    { label : String, value : a }


type Color
    = Red
    | Green
    | Custom Int Int Int


type Tree a
    = Leaf
    | Node (Tree a) a (Tree a)


type Expression
    = Number Int
    | Pair ( Expression, Expression )
    | Scaled (Labeled Expression)
    | Choice (Maybe ( Expression, Int ))


type OnlyOne
    = OnlyOne String


type Secret
    = Secret Int


{-| Numbers, texts and characters.
-}
literals : ( ( Int, Float, Float ), ( String, Char, Bool ) )
literals =
    ( ( -42, 1.5, 3 ), ( "a \"quote\", a $name, a \\ and\nlines é", '\'', True ) )


arithmetic : Int -> Int -> Int
arithmetic a b =
    -a + (a - (b - 1)) * 2 - (a + b) // 3 + modBy 4 a - -b


compareAll : Int -> Int -> List Bool
compareAll a b =
    [ a < b, a <= b, a > b, a >= b, a == b, a /= b, 0 < a && b > 0 || not (a == 1), xor (a > 1) (b > 1), (a == b) == (b == a) ]


comparePair : ( Int, String ) -> ( Int, String ) -> Bool
comparePair a b =
    a < b && ( 1, "a" ) /= a


toPosition : Point -> Position
toPosition point =
    point


moveBy : Int -> Point -> Point
moveBy distance point =
    { point | x = point.x + distance, y = 0 }


makeLine : String -> Line
makeLine sku =
    Line sku 1 2


relabel : Labeled a -> String -> Labeled a
relabel item label =
    { item | label = label }


labels : List (Labeled Int)
labels =
    [ { value = 1, label = "one" }, Labeled "two" 2 ]


size : Point -> String
size point =
    let
        area =
            point.x * point.y

        isLarge =
            area > 100
    in
    if isLarge then
        "large"

    else if area > 10 then
        "medium"

    else
        "small"


swap : ( a, b ) -> ( b, a )
swap pair =
    let
        ( first, second ) =
            pair
    in
    ( second, first )


color : Color -> String
color value =
    case value of
        Red ->
            "red"

        Custom 0 _ 0 ->
            "green only"

        Custom r g b ->
            String.fromInt (r + g + b)

        Green ->
            "green"


depth : Tree a -> Int
depth tree =
    case tree of
        Leaf ->
            0

        Node left _ right ->
            1 + max (depth left) (depth right)


insert : comparable -> Tree comparable -> Tree comparable
insert item tree =
    case tree of
        Leaf ->
            Node Leaf item Leaf

        Node left value right ->
            if item < value then
                Node (insert item left) value right

            else if item > value then
                Node left value (insert item right)

            else
                tree


evaluate : Expression -> Int
evaluate expression =
    case expression of
        Number n ->
            n

        Pair ( Number 0, _ ) ->
            0

        Pair ( left, right ) ->
            evaluate left + evaluate right

        Scaled item ->
            evaluate item.value * String.length item.label

        Choice (Just ( Number n, m )) ->
            n * m

        Choice (Just pair) ->
            Tuple.second pair

        Choice Nothing ->
            -1


example : Expression
example =
    Pair ( Scaled { label = "abc", value = Number 2 }, Choice (Just ( Pair ( Number 1, Number 2 ), 7 )) )


sumOf : List Int -> Int
sumOf list =
    case list of
        [] ->
            0

        first :: rest ->
            first + sumOf rest


lists : List (Maybe Int) -> String
lists items =
    case items of
        [] ->
            "empty"

        [ Nothing ] ->
            "nothing"

        [ Just n ] ->
            "one " ++ String.fromInt n

        (Just 1) :: (((Just n) :: _) as rest) ->
            "one, " ++ String.fromInt n ++ " and " ++ String.fromInt (List.length rest)

        _ :: Nothing :: rest ->
            String.fromInt (List.length rest) ++ " more"

        _ ->
            "other"


nested : Maybe (List (List String)) -> ( Int, Bool ) -> String
nested value flags =
    case ( value, flags ) of
        ( Nothing, ( _, True ) ) ->
            "none"

        ( Just ((name :: _) :: _), ( 1, _ ) ) ->
            name

        ( Just [], _ ) ->
            "no lists"

        ( Just (names :: _), ( n, False ) ) ->
            String.join "," names ++ String.fromInt n

        _ ->
            "rest"


words : String -> Int
words text =
    case text of
        "one" ->
            1

        "$two" ->
            2

        _ ->
            String.length text


grade : Char -> Int
grade letter =
    case letter of
        'a' ->
            1

        '\'' ->
            2

        _ ->
            Char.toCode letter


unwrapLet : OnlyOne -> String
unwrapLet one =
    let
        (OnlyOne text) =
            one
    in
    text ++ text


defaults : Maybe Int -> ( Int, Int, Float )
defaults value =
    ( Maybe.withDefault 0 value, Maybe.withDefault 1 Nothing, Maybe.withDefault 2 (Just 0.5) )


members : Int -> Bool
members n =
    List.member n [ 1, 2, 3 ] || List.member (Just n) [ Nothing, Just 4 ] || List.isEmpty [] || List.member [] [ [ n ] ]


results : String -> Result String Int
results text =
    case String.toInt text of
        Just n ->
            if n < 0 then
                Err ("negative: " ++ text)

            else
                Ok n

        Nothing ->
            Err "not a number"


double : number -> number
double n =
    n * 2 - 0


largest : comparable -> comparable -> comparable
largest a b =
    if a < b then
        b

    else
        a


join : appendable -> appendable -> appendable
join a b =
    a ++ b ++ a


useGenerics : ( ( Int, Float ), ( String, List Int ) )
useGenerics =
    ( ( double 4, double 1.5 ), ( largest "a" "b", join [ 1 ] [ 2, 3 ] ) )


nothing : List a
nothing =
    []


emptyLength : Int
emptyLength =
    List.length nothing + List.length [] + 1


order : Int -> Int -> String
order a b =
    case compare a b of
        LT ->
            "less"

        EQ ->
            "equal"

        GT ->
            "greater"


shadow : Int -> Int
shadow std =
    let
        type_ =
            std + 1

        acmeOrders =
            type_ * 2
    in
    acmeOrders


secret : Secret -> Int
secret value =
    case value of
        Secret n ->
            n


long : Bool -> Bool -> Int -> Bool
long isFirstCondition isSecondCondition numberOfItems =
    (isFirstCondition && isSecondCondition && numberOfItems > 100) || (not isFirstCondition && numberOfItems < 1000) || (isSecondCondition && numberOfItems == 5)


unit : () -> Int
unit value =
    case value of
        () ->
            1


total : List Line -> Rounding -> Int
total lines rounding =
    case lines of
        [] ->
            0

        line :: rest ->
            Prices.round2 rounding (Prices.lineTotal line) + total rest rounding


nestedLet : Int -> Int
nestedLet n =
    max
        (let
            next =
                n + 1
         in
         next * next
        )
        (10
            - (if n > 2 then
                1

               else
                2
              )
        )


sameLine : Line -> Line -> Bool
sameLine a b =
    a == b || a == Line "x" 1 1.5
