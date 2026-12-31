module Acme.Orders.Reports exposing (..)

{-| Dictionaries, sets, keys and aggregations.
-}

import Dict exposing (Dict)
import Morphir.SDK.Aggregate exposing (..)
import Morphir.SDK.Key exposing (key2)
import Set exposing (Set)


type Kind
    = Big
    | Small Int


type alias Row =
    { region : String, product : String, kind : Kind, value : Float }


type alias Total =
    { region : String, count : Float, sum : Float, max : Float, min : Float }


totals : List Row -> List Total
totals rows =
    rows
        |> groupBy .region
        |> aggregate
            (\region inputs ->
                { region = region
                , count = inputs (count |> withFilter (\a -> a.value < 7))
                , sum = inputs (sumOf .value)
                , max = inputs (maximumOf .value)
                , min = inputs (minimumOf .value)
                }
            )


byKind : List Row -> List ( Kind, Float )
byKind rows =
    rows |> groupBy .kind |> aggregate (\kind inputs -> ( kind, inputs (averageOf .value) ))


shares : List Row -> List ( String, Float )
shares rows =
    rows |> aggregateMap (sumOf .value |> byKey .region) (\total row -> ( row.product, row.value / total ))


four : List Row -> Float -> List Float
four rows low =
    rows
        |> List.filter (\r -> r.value > 0)
        |> aggregateMap4
            (sumOf .value |> byKey .region)
            (maximumOf .value |> byKey .product |> withFilter (\r -> r.value > low))
            (minimumOf .value |> byKey (key2 .region .product))
            (weightedAverageOf (always 1) .value)
            (\a b c d row -> a * b / row.value + c + d)


index : List Row -> Dict String (List Float)
index rows =
    List.foldl
        (\r d -> Dict.update r.region (\old -> Just (r.value :: Maybe.withDefault [] old)) d)
        Dict.empty
        rows


sizes : Dict String (List Float) -> List String
sizes d =
    Dict.toList d |> List.map (\( k, vs ) -> k ++ String.fromInt (List.length vs))


regions : List Row -> Set String
regions rows =
    Set.union (Set.fromList (List.map .region rows)) (Set.singleton "z")


find : String -> Dict String Int -> Int
find k d =
    Dict.get k d |> Maybe.withDefault -1
