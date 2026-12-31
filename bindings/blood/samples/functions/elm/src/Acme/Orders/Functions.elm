module Acme.Orders.Functions exposing (..)

{-| The forms of functions that the Blood extension supports.
-}


type alias Line =
    { sku : String, qty : Int }


type alias Rule =
    Line -> Bool


-- Lambdas, names, fields and partial applications as arguments


pipeline : List Line -> List Int
pipeline lines =
    lines |> List.filter (\l -> l.qty > 1) |> List.map .qty |> List.map ((+) 1 >> (*) 2)


folds : List Int -> Int
folds xs =
    List.foldl (+) 0 xs + List.foldl (\x acc -> acc * 2 + x) 1 xs + List.foldl max 0 xs


patterns : List ( Int, String ) -> List String
patterns pairs =
    List.map (\( n, _ ) -> String.fromInt n) pairs ++ List.map Tuple.second pairs ++ List.map (\_ -> "k") pairs


constructors : List ( String, Int ) -> List Line
constructors pairs =
    List.map (\( a, b ) -> Line a b) pairs


wrapped : List Int -> List (Maybe Int)
wrapped xs =
    List.map Just xs


nested : List (List Int) -> Int -> List (List Int)
nested lists k =
    List.map (\list -> List.map (\x -> x + k + List.length list) list) lists


maybes : Maybe Line -> Maybe Int
maybes m =
    m
        |> Maybe.map .qty
        |> Maybe.andThen
            (\q ->
                if q > 0 then
                    Just (q * 2)

                else
                    Nothing
            )


sorted : List Line -> List Line
sorted lines =
    List.sortBy (\l -> ( l.qty, l.sku )) lines |> List.filter (.qty >> (\q -> q /= 0))



-- Functions as parameters


applyTo : a -> (a -> b) -> b
applyTo x f =
    f x


compose : (a -> b) -> (b -> c) -> a -> c
compose f g x =
    g (f x)


combine : (Int -> Int -> Int) -> Int -> Int
combine f x =
    f x (f 1 2)


forward : (Int -> Int) -> List Int -> List Int
forward f xs =
    List.map f xs ++ List.map (\x -> f (f x)) xs ++ List.map (always 3) xs


useParameters : Line -> ( Int, String, Int )
useParameters line =
    ( applyTo line .qty, compose .sku (\s -> s ++ "!") line, combine (\a b -> a * 10 + b) 4 )



-- Results that are functions


atLeast : Int -> Rule
atLeast n =
    \line -> line.qty >= n


below : Int -> Rule
below n line =
    line.qty < n


between : Int -> Int -> List Line -> List Line
between low high lines =
    List.filter (atLeast low) lines |> List.filter (below high)


adjust : Maybe Int -> Int -> Int
adjust m =
    case m of
        Just n ->
            \x -> x - n

        Nothing ->
            identity


adjustAll : List Int -> List Int
adjustAll xs =
    List.map (adjust (Just 2)) xs ++ List.map (adjust Nothing) xs



-- Local functions


simple : Int -> Int
simple n =
    let
        f x =
            x * n
    in
    f 1 + f 20


generic : List a -> Int
generic items =
    let
        count : List b -> Int
        count list =
            List.length list
    in
    count items


multiply : Int -> Int -> Int
multiply n times =
    let
        go : Int -> Int -> Int
        go k acc =
            if k == 0 then
                acc

            else
                go (k - 1) (acc + n)
    in
    go times 0


isEven : Int -> Bool
isEven n =
    let
        even k =
            if k == 0 then
                True

            else
                odd (k - 1)

        odd k =
            if k == 0 then
                False

            else
                even (k - 1)
    in
    even n


values : Int -> List Int
values n =
    let
        add =
            \x -> x + n

        largest =
            max n
    in
    List.map add (List.map largest [ 1, 9 ])


captures : List Line -> Int -> List Int
captures lines k =
    let
        bonus =
            k * 2

        score line extra =
            line.qty * bonus + extra

        all e =
            List.map (\l -> score l (e + k)) lines
    in
    all 1 ++ all 2


fill : a -> List b -> List a
fill z items =
    let
        go n acc =
            if n == 0 then
                acc

            else
                go (n - 1) (z :: acc)
    in
    go (List.length items) []
