module Acme.Bonds.Coupons exposing (..)

import Dict exposing (Dict)
import Morphir.SDK.LocalDate as LocalDate exposing (DayOfWeek(..), LocalDate, Month(..))


{-| A bond pays a coupon each `couponMonths` months, from the day of its issue to its maturity.
-}
type alias Bond =
    { issued : LocalDate
    , maturity : LocalDate
    , couponMonths : Int
    }


type Settlement
    = OnDate LocalDate
    | AfterDays Int


type Quarter
    = Quarter Int Month


{-| Counted from the issue, so that a coupon on the last day of a month stays there.
-}
coupon : Bond -> Int -> LocalDate
coupon bond number =
    LocalDate.addMonths (number * bond.couponMonths) bond.issued


couponCount : Bond -> Int
couponCount bond =
    LocalDate.diffInMonths bond.issued bond.maturity // bond.couponMonths


coupons : Bond -> List LocalDate
coupons bond =
    List.range 1 (couponCount bond)
        |> List.map (coupon bond)


{-| Moves a day in a weekend to the next Monday.
-}
following : LocalDate -> LocalDate
following date =
    case LocalDate.dayOfWeek date of
        Saturday ->
            LocalDate.addDays 2 date

        Sunday ->
            LocalDate.addDays 1 date

        _ ->
            date


settle : LocalDate -> Settlement -> LocalDate
settle traded settlement =
    case settlement of
        OnDate date ->
            following date

        AfterDays days ->
            following (LocalDate.addDays days traded)


quarter : LocalDate -> Quarter
quarter date =
    case LocalDate.month date of
        January ->
            Quarter (LocalDate.year date) January

        February ->
            Quarter (LocalDate.year date) January

        March ->
            Quarter (LocalDate.year date) January

        April ->
            Quarter (LocalDate.year date) April

        May ->
            Quarter (LocalDate.year date) April

        June ->
            Quarter (LocalDate.year date) April

        July ->
            Quarter (LocalDate.year date) July

        August ->
            Quarter (LocalDate.year date) July

        September ->
            Quarter (LocalDate.year date) July

        _ ->
            Quarter (LocalDate.year date) October


isYearEnd : LocalDate -> Bool
isYearEnd date =
    LocalDate.month date == December && LocalDate.day date == 31


{-| The number of trades in each month, for example `2024-03`.
-}
tradesByMonth : List String -> Dict String Int
tradesByMonth texts =
    texts
        |> List.filterMap LocalDate.fromISO
        |> List.foldl
            (\date counts ->
                let
                    key : String
                    key =
                        String.left 7 (LocalDate.toISOString date)
                in
                Dict.insert key (Maybe.withDefault 0 (Dict.get key counts) + 1) counts
            )
            Dict.empty


describe : Int -> Int -> Int -> String
describe year month day =
    case LocalDate.fromParts year month day of
        Just date ->
            LocalDate.toISOString date

        Nothing ->
            "no date"


ages : LocalDate -> LocalDate -> List Int
ages from to =
    [ LocalDate.diffInDays from to
    , LocalDate.diffInWeeks from to
    , LocalDate.diffInMonths from to
    , LocalDate.diffInYears from to
    ]
