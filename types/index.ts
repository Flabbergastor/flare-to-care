export type Restroom = {
  id: number
  name: string
  street: string
  city: string
  state: string
  accessible: boolean
  unisex: boolean
  directions: string | null
  comment: string | null
  latitude: number
  longitude: number
  distance: number
  upvote: number
  downvote: number
}
