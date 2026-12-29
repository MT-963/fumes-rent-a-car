
export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[]

export type Database = {
  
  "graphql_public": {
          Tables: {
            [_ in never]: never
          }
          Views: {
            [_ in never]: never
          }
          Functions: {
            "graphql":
{ Args: { "extensions"?: Json,"operationName"?: string,"query"?: string,"variables"?: Json }; Returns: Json
                           }
          }
          Enums: {
            [_ in never]: never
          }
          CompositeTypes: {
            [_ in never]: never
          }
        },"public": {
          Tables: {
            "admin_users": {
                  Row: {
                    "created_at": string,"user_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "created_at"?: string,"user_id": string
                  }
                  Update: {
                    "created_at"?: string,"user_id"?: string
                  }
                  Relationships: [
                    
                  ]
                },"analytics_events": {
                  Row: {
                    "content_slug": string | null,"content_type": string | null,"country": string | null,"device": string,"event": string,"id": number,"locale": string,"occurred_at": string,"path": string,"referrer": string | null,"visitor": string
                  }
                  ComputedFields: never
                  Insert: {
                    "content_slug"?: string | null,"content_type"?: string | null,"country"?: string | null,"device": string,"event": string,"id"?: never,"locale": string,"occurred_at"?: string,"path": string,"referrer"?: string | null,"visitor": string
                  }
                  Update: {
                    "content_slug"?: string | null,"content_type"?: string | null,"country"?: string | null,"device"?: string,"event"?: string,"id"?: never,"locale"?: string,"occurred_at"?: string,"path"?: string,"referrer"?: string | null,"visitor"?: string
                  }
                  Relationships: [
                    
                  ]
                },"analytics_salts": {
                  Row: {
                    "day": string,"salt": string
                  }
                  ComputedFields: never
                  Insert: {
                    "day": string,"salt"?: string
                  }
                  Update: {
                    "day"?: string,"salt"?: string
                  }
                  Relationships: [
                    
                  ]
                },"blog_post_destinations": {
                  Row: {
                    "destination_id": string,"item_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "destination_id": string,"item_id": string
                  }
                  Update: {
                    "destination_id"?: string,"item_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "blog_post_destinations_destination_id_fkey"
      columns: ["destination_id"]
isOneToOne: false
      referencedRelation: "destinations"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "blog_post_destinations_item_id_fkey"
      columns: ["item_id"]
isOneToOne: false
      referencedRelation: "blog_posts"
      referencedColumns: ["id"]
    }
                  ]
                },"blog_post_related": {
                  Row: {
                    "item_id": string,"post_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "item_id": string,"post_id": string
                  }
                  Update: {
                    "item_id"?: string,"post_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "blog_post_related_item_id_fkey"
      columns: ["item_id"]
isOneToOne: false
      referencedRelation: "blog_posts"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "blog_post_related_post_id_fkey"
      columns: ["post_id"]
isOneToOne: false
      referencedRelation: "blog_posts"
      referencedColumns: ["id"]
    }
                  ]
                },"blog_post_sources": {
                  Row: {
                    "claim": string,"display_order": number,"id": string,"is_public": boolean,"item_id": string,"language": string,"notes": string,"published_on": string,"publisher": string,"status": string,"title": string,"url": string,"verified_on": string | null
                  }
                  ComputedFields: never
                  Insert: {
                    "claim"?: string,"display_order"?: number,"id"?: string,"is_public"?: boolean,"item_id": string,"language"?: string,"notes"?: string,"published_on"?: string,"publisher"?: string,"status"?: string,"title": string,"url": string,"verified_on"?: string | null
                  }
                  Update: {
                    "claim"?: string,"display_order"?: number,"id"?: string,"is_public"?: boolean,"item_id"?: string,"language"?: string,"notes"?: string,"published_on"?: string,"publisher"?: string,"status"?: string,"title"?: string,"url"?: string,"verified_on"?: string | null
                  }
                  Relationships: [
                    {
      foreignKeyName: "blog_post_sources_item_id_fkey"
      columns: ["item_id"]
isOneToOne: false
      referencedRelation: "blog_posts"
      referencedColumns: ["id"]
    }
                  ]
                },"blog_post_tags": {
                  Row: {
                    "item_id": string,"tag_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "item_id": string,"tag_id": string
                  }
                  Update: {
                    "item_id"?: string,"tag_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "blog_post_tags_item_id_fkey"
      columns: ["item_id"]
isOneToOne: false
      referencedRelation: "blog_posts"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "blog_post_tags_tag_id_fkey"
      columns: ["tag_id"]
isOneToOne: false
      referencedRelation: "content_categories"
      referencedColumns: ["id"]
    }
                  ]
                },"blog_post_translations": {
                  Row: {
                    "body": string,"cover_alt": string,"excerpt": string,"faqs": NonNullable<Json>,"id": string,"item_id": string,"locale": string,"reading_minutes": number,"seo_description": string,"seo_title": string,"slug": string | null,"title": string,"whatsapp_message": string
                  }
                  ComputedFields: never
                  Insert: {
                    "body"?: string,"cover_alt"?: string,"excerpt"?: string,"faqs"?: NonNullable<Json>,"id"?: string,"item_id": string,"locale": string,"reading_minutes"?: number,"seo_description"?: string,"seo_title"?: string,"slug"?: string | null,"title"?: string,"whatsapp_message"?: string
                  }
                  Update: {
                    "body"?: string,"cover_alt"?: string,"excerpt"?: string,"faqs"?: NonNullable<Json>,"id"?: string,"item_id"?: string,"locale"?: string,"reading_minutes"?: number,"seo_description"?: string,"seo_title"?: string,"slug"?: string | null,"title"?: string,"whatsapp_message"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "blog_post_translations_item_id_fkey"
      columns: ["item_id"]
isOneToOne: false
      referencedRelation: "blog_posts"
      referencedColumns: ["id"]
    }
                  ]
                },"blog_post_vehicles": {
                  Row: {
                    "item_id": string,"vehicle_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "item_id": string,"vehicle_id": string
                  }
                  Update: {
                    "item_id"?: string,"vehicle_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "blog_post_vehicles_item_id_fkey"
      columns: ["item_id"]
isOneToOne: false
      referencedRelation: "blog_posts"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "blog_post_vehicles_vehicle_id_fkey"
      columns: ["vehicle_id"]
isOneToOne: false
      referencedRelation: "vehicles"
      referencedColumns: ["id"]
    }
                  ]
                },"blog_posts": {
                  Row: {
                    "category_id": string | null,"cover_credit": string | null,"cover_credit_url": string | null,"cover_path": string | null,"created_at": string,"id": string,"is_featured": boolean,"is_published": boolean,"last_verified_on": string | null,"og_image_path": string | null,"published_at": string | null,"review_status": string,"slug": string,"updated_at": string
                  }
                  ComputedFields: never
                  Insert: {
                    "category_id"?: string | null,"cover_credit"?: string | null,"cover_credit_url"?: string | null,"cover_path"?: string | null,"created_at"?: string,"id"?: string,"is_featured"?: boolean,"is_published"?: boolean,"last_verified_on"?: string | null,"og_image_path"?: string | null,"published_at"?: string | null,"review_status"?: string,"slug": string,"updated_at"?: string
                  }
                  Update: {
                    "category_id"?: string | null,"cover_credit"?: string | null,"cover_credit_url"?: string | null,"cover_path"?: string | null,"created_at"?: string,"id"?: string,"is_featured"?: boolean,"is_published"?: boolean,"last_verified_on"?: string | null,"og_image_path"?: string | null,"published_at"?: string | null,"review_status"?: string,"slug"?: string,"updated_at"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "blog_posts_category_id_fkey"
      columns: ["category_id"]
isOneToOne: false
      referencedRelation: "content_categories"
      referencedColumns: ["id"]
    }
                  ]
                },"content_categories": {
                  Row: {
                    "created_at": string,"display_order": number,"id": string,"kind": string,"name_ar": string,"name_en": string,"name_tr": string,"slug": string,"updated_at": string
                  }
                  ComputedFields: never
                  Insert: {
                    "created_at"?: string,"display_order"?: number,"id"?: string,"kind": string,"name_ar": string,"name_en": string,"name_tr": string,"slug": string,"updated_at"?: string
                  }
                  Update: {
                    "created_at"?: string,"display_order"?: number,"id"?: string,"kind"?: string,"name_ar"?: string,"name_en"?: string,"name_tr"?: string,"slug"?: string,"updated_at"?: string
                  }
                  Relationships: [
                    
                  ]
                },"destination_sources": {
                  Row: {
                    "claim": string,"display_order": number,"id": string,"is_public": boolean,"item_id": string,"language": string,"notes": string,"published_on": string,"publisher": string,"status": string,"title": string,"url": string,"verified_on": string | null
                  }
                  ComputedFields: never
                  Insert: {
                    "claim"?: string,"display_order"?: number,"id"?: string,"is_public"?: boolean,"item_id": string,"language"?: string,"notes"?: string,"published_on"?: string,"publisher"?: string,"status"?: string,"title": string,"url": string,"verified_on"?: string | null
                  }
                  Update: {
                    "claim"?: string,"display_order"?: number,"id"?: string,"is_public"?: boolean,"item_id"?: string,"language"?: string,"notes"?: string,"published_on"?: string,"publisher"?: string,"status"?: string,"title"?: string,"url"?: string,"verified_on"?: string | null
                  }
                  Relationships: [
                    {
      foreignKeyName: "destination_sources_item_id_fkey"
      columns: ["item_id"]
isOneToOne: false
      referencedRelation: "destinations"
      referencedColumns: ["id"]
    }
                  ]
                },"destination_translations": {
                  Row: {
                    "best_season": string,"body": string,"cover_alt": string,"faqs": NonNullable<Json>,"id": string,"item_id": string,"locale": string,"name": string,"reading_minutes": number,"road_conditions": string,"seo_description": string,"seo_title": string,"slug": string | null,"start_location": string,"summary": string,"tips": string,"whatsapp_message": string
                  }
                  ComputedFields: never
                  Insert: {
                    "best_season"?: string,"body"?: string,"cover_alt"?: string,"faqs"?: NonNullable<Json>,"id"?: string,"item_id": string,"locale": string,"name"?: string,"reading_minutes"?: number,"road_conditions"?: string,"seo_description"?: string,"seo_title"?: string,"slug"?: string | null,"start_location"?: string,"summary"?: string,"tips"?: string,"whatsapp_message"?: string
                  }
                  Update: {
                    "best_season"?: string,"body"?: string,"cover_alt"?: string,"faqs"?: NonNullable<Json>,"id"?: string,"item_id"?: string,"locale"?: string,"name"?: string,"reading_minutes"?: number,"road_conditions"?: string,"seo_description"?: string,"seo_title"?: string,"slug"?: string | null,"start_location"?: string,"summary"?: string,"tips"?: string,"whatsapp_message"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "destination_translations_item_id_fkey"
      columns: ["item_id"]
isOneToOne: false
      referencedRelation: "destinations"
      referencedColumns: ["id"]
    }
                  ]
                },"destination_vehicles": {
                  Row: {
                    "item_id": string,"vehicle_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "item_id": string,"vehicle_id": string
                  }
                  Update: {
                    "item_id"?: string,"vehicle_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "destination_vehicles_item_id_fkey"
      columns: ["item_id"]
isOneToOne: false
      referencedRelation: "destinations"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "destination_vehicles_vehicle_id_fkey"
      columns: ["vehicle_id"]
isOneToOne: false
      referencedRelation: "vehicles"
      referencedColumns: ["id"]
    }
                  ]
                },"destinations": {
                  Row: {
                    "cover_credit": string | null,"cover_credit_url": string | null,"cover_path": string | null,"created_at": string,"display_order": number,"distance_km": number | null,"distance_source_url": string | null,"duration_minutes": number | null,"id": string,"is_featured": boolean,"is_published": boolean,"last_verified_on": string | null,"latitude": number | null,"longitude": number | null,"maps_url": string | null,"recommended_categories": (string)[],"review_status": string,"slug": string,"updated_at": string
                  }
                  ComputedFields: never
                  Insert: {
                    "cover_credit"?: string | null,"cover_credit_url"?: string | null,"cover_path"?: string | null,"created_at"?: string,"display_order"?: number,"distance_km"?: number | null,"distance_source_url"?: string | null,"duration_minutes"?: number | null,"id"?: string,"is_featured"?: boolean,"is_published"?: boolean,"last_verified_on"?: string | null,"latitude"?: number | null,"longitude"?: number | null,"maps_url"?: string | null,"recommended_categories"?: (string)[],"review_status"?: string,"slug": string,"updated_at"?: string
                  }
                  Update: {
                    "cover_credit"?: string | null,"cover_credit_url"?: string | null,"cover_path"?: string | null,"created_at"?: string,"display_order"?: number,"distance_km"?: number | null,"distance_source_url"?: string | null,"duration_minutes"?: number | null,"id"?: string,"is_featured"?: boolean,"is_published"?: boolean,"last_verified_on"?: string | null,"latitude"?: number | null,"longitude"?: number | null,"maps_url"?: string | null,"recommended_categories"?: (string)[],"review_status"?: string,"slug"?: string,"updated_at"?: string
                  }
                  Relationships: [
                    
                  ]
                },"faq_translations": {
                  Row: {
                    "answer": string,"id": string,"item_id": string,"locale": string,"question": string
                  }
                  ComputedFields: never
                  Insert: {
                    "answer"?: string,"id"?: string,"item_id": string,"locale": string,"question"?: string
                  }
                  Update: {
                    "answer"?: string,"id"?: string,"item_id"?: string,"locale"?: string,"question"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "faq_translations_item_id_fkey"
      columns: ["item_id"]
isOneToOne: false
      referencedRelation: "faqs"
      referencedColumns: ["id"]
    }
                  ]
                },"faqs": {
                  Row: {
                    "category_id": string | null,"content_key": string | null,"created_at": string,"display_order": number,"id": string,"is_featured": boolean,"is_published": boolean,"review_status": string,"updated_at": string
                  }
                  ComputedFields: never
                  Insert: {
                    "category_id"?: string | null,"content_key"?: string | null,"created_at"?: string,"display_order"?: number,"id"?: string,"is_featured"?: boolean,"is_published"?: boolean,"review_status"?: string,"updated_at"?: string
                  }
                  Update: {
                    "category_id"?: string | null,"content_key"?: string | null,"created_at"?: string,"display_order"?: number,"id"?: string,"is_featured"?: boolean,"is_published"?: boolean,"review_status"?: string,"updated_at"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "faqs_category_id_fkey"
      columns: ["category_id"]
isOneToOne: false
      referencedRelation: "content_categories"
      referencedColumns: ["id"]
    }
                  ]
                },"gallery_item_translations": {
                  Row: {
                    "alt": string,"caption": string,"id": string,"item_id": string,"locale": string
                  }
                  ComputedFields: never
                  Insert: {
                    "alt"?: string,"caption"?: string,"id"?: string,"item_id": string,"locale": string
                  }
                  Update: {
                    "alt"?: string,"caption"?: string,"id"?: string,"item_id"?: string,"locale"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "gallery_item_translations_item_id_fkey"
      columns: ["item_id"]
isOneToOne: false
      referencedRelation: "gallery_items"
      referencedColumns: ["id"]
    }
                  ]
                },"gallery_items": {
                  Row: {
                    "category_id": string | null,"created_at": string,"credit": string | null,"credit_url": string | null,"destination_id": string | null,"display_order": number,"height": number | null,"id": string,"image_path": string,"is_published": boolean,"post_id": string | null,"updated_at": string,"video_url": string | null,"width": number | null
                  }
                  ComputedFields: never
                  Insert: {
                    "category_id"?: string | null,"created_at"?: string,"credit"?: string | null,"credit_url"?: string | null,"destination_id"?: string | null,"display_order"?: number,"height"?: number | null,"id"?: string,"image_path": string,"is_published"?: boolean,"post_id"?: string | null,"updated_at"?: string,"video_url"?: string | null,"width"?: number | null
                  }
                  Update: {
                    "category_id"?: string | null,"created_at"?: string,"credit"?: string | null,"credit_url"?: string | null,"destination_id"?: string | null,"display_order"?: number,"height"?: number | null,"id"?: string,"image_path"?: string,"is_published"?: boolean,"post_id"?: string | null,"updated_at"?: string,"video_url"?: string | null,"width"?: number | null
                  }
                  Relationships: [
                    {
      foreignKeyName: "gallery_items_category_id_fkey"
      columns: ["category_id"]
isOneToOne: false
      referencedRelation: "content_categories"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "gallery_items_destination_id_fkey"
      columns: ["destination_id"]
isOneToOne: false
      referencedRelation: "destinations"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "gallery_items_post_id_fkey"
      columns: ["post_id"]
isOneToOne: false
      referencedRelation: "blog_posts"
      referencedColumns: ["id"]
    }
                  ]
                },"marketing_campaigns": {
                  Row: {
                    "created_at": string,"design": NonNullable<Json>,"id": string,"name": string,"updated_at": string,"vehicle_id": string | null
                  }
                  ComputedFields: never
                  Insert: {
                    "created_at"?: string,"design": NonNullable<Json>,"id"?: string,"name": string,"updated_at"?: string,"vehicle_id"?: string | null
                  }
                  Update: {
                    "created_at"?: string,"design"?: NonNullable<Json>,"id"?: string,"name"?: string,"updated_at"?: string,"vehicle_id"?: string | null
                  }
                  Relationships: [
                    {
      foreignKeyName: "marketing_campaigns_vehicle_id_fkey"
      columns: ["vehicle_id"]
isOneToOne: false
      referencedRelation: "vehicles"
      referencedColumns: ["id"]
    }
                  ]
                },"page_translations": {
                  Row: {
                    "content": NonNullable<Json>,"id": string,"locale": string,"page_key": string,"updated_at": string
                  }
                  ComputedFields: never
                  Insert: {
                    "content"?: NonNullable<Json>,"id"?: string,"locale": string,"page_key": string,"updated_at"?: string
                  }
                  Update: {
                    "content"?: NonNullable<Json>,"id"?: string,"locale"?: string,"page_key"?: string,"updated_at"?: string
                  }
                  Relationships: [
                    
                  ]
                },"reviews": {
                  Row: {
                    "author_name": string,"body": string,"created_at": string,"display_order": number,"external_id": string | null,"id": string,"is_featured": boolean,"is_published": boolean,"locale": string,"photo_path": string | null,"rating": number,"review_date": string,"source": string,"source_url": string | null,"synced_at": string | null,"updated_at": string
                  }
                  ComputedFields: never
                  Insert: {
                    "author_name": string,"body": string,"created_at"?: string,"display_order"?: number,"external_id"?: string | null,"id"?: string,"is_featured"?: boolean,"is_published"?: boolean,"locale": string,"photo_path"?: string | null,"rating": number,"review_date": string,"source"?: string,"source_url"?: string | null,"synced_at"?: string | null,"updated_at"?: string
                  }
                  Update: {
                    "author_name"?: string,"body"?: string,"created_at"?: string,"display_order"?: number,"external_id"?: string | null,"id"?: string,"is_featured"?: boolean,"is_published"?: boolean,"locale"?: string,"photo_path"?: string | null,"rating"?: number,"review_date"?: string,"source"?: string,"source_url"?: string | null,"synced_at"?: string | null,"updated_at"?: string
                  }
                  Relationships: [
                    
                  ]
                },"service_translations": {
                  Row: {
                    "description": string,"id": string,"item_id": string,"locale": string,"title": string
                  }
                  ComputedFields: never
                  Insert: {
                    "description"?: string,"id"?: string,"item_id": string,"locale": string,"title"?: string
                  }
                  Update: {
                    "description"?: string,"id"?: string,"item_id"?: string,"locale"?: string,"title"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "service_translations_item_id_fkey"
      columns: ["item_id"]
isOneToOne: false
      referencedRelation: "services"
      referencedColumns: ["id"]
    }
                  ]
                },"services": {
                  Row: {
                    "created_at": string,"display_order": number,"icon": string,"id": string,"image_path": string | null,"is_featured": boolean,"is_published": boolean,"slug": string,"updated_at": string
                  }
                  ComputedFields: never
                  Insert: {
                    "created_at"?: string,"display_order"?: number,"icon"?: string,"id"?: string,"image_path"?: string | null,"is_featured"?: boolean,"is_published"?: boolean,"slug": string,"updated_at"?: string
                  }
                  Update: {
                    "created_at"?: string,"display_order"?: number,"icon"?: string,"id"?: string,"image_path"?: string | null,"is_featured"?: boolean,"is_published"?: boolean,"slug"?: string,"updated_at"?: string
                  }
                  Relationships: [
                    
                  ]
                },"site_settings": {
                  Row: {
                    "id": string,"is_public": boolean,"setting_key": string,"setting_value": NonNullable<Json>,"updated_at": string
                  }
                  ComputedFields: never
                  Insert: {
                    "id"?: string,"is_public"?: boolean,"setting_key": string,"setting_value"?: NonNullable<Json>,"updated_at"?: string
                  }
                  Update: {
                    "id"?: string,"is_public"?: boolean,"setting_key"?: string,"setting_value"?: NonNullable<Json>,"updated_at"?: string
                  }
                  Relationships: [
                    
                  ]
                },"special_offer_translations": {
                  Row: {
                    "description": string,"id": string,"item_id": string,"locale": string,"terms": string,"title": string
                  }
                  ComputedFields: never
                  Insert: {
                    "description"?: string,"id"?: string,"item_id": string,"locale": string,"terms"?: string,"title"?: string
                  }
                  Update: {
                    "description"?: string,"id"?: string,"item_id"?: string,"locale"?: string,"terms"?: string,"title"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "special_offer_translations_item_id_fkey"
      columns: ["item_id"]
isOneToOne: false
      referencedRelation: "special_offers"
      referencedColumns: ["id"]
    }
                  ]
                },"special_offer_vehicles": {
                  Row: {
                    "item_id": string,"vehicle_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "item_id": string,"vehicle_id": string
                  }
                  Update: {
                    "item_id"?: string,"vehicle_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "special_offer_vehicles_item_id_fkey"
      columns: ["item_id"]
isOneToOne: false
      referencedRelation: "special_offers"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "special_offer_vehicles_vehicle_id_fkey"
      columns: ["vehicle_id"]
isOneToOne: false
      referencedRelation: "vehicles"
      referencedColumns: ["id"]
    }
                  ]
                },"special_offers": {
                  Row: {
                    "created_at": string,"discount_percent": number | null,"display_order": number,"ends_at": string | null,"id": string,"image_path": string | null,"is_featured": boolean,"is_published": boolean,"slug": string,"starts_at": string | null,"updated_at": string
                  }
                  ComputedFields: never
                  Insert: {
                    "created_at"?: string,"discount_percent"?: number | null,"display_order"?: number,"ends_at"?: string | null,"id"?: string,"image_path"?: string | null,"is_featured"?: boolean,"is_published"?: boolean,"slug": string,"starts_at"?: string | null,"updated_at"?: string
                  }
                  Update: {
                    "created_at"?: string,"discount_percent"?: number | null,"display_order"?: number,"ends_at"?: string | null,"id"?: string,"image_path"?: string | null,"is_featured"?: boolean,"is_published"?: boolean,"slug"?: string,"starts_at"?: string | null,"updated_at"?: string
                  }
                  Relationships: [
                    
                  ]
                },"vehicle_categories": {
                  Row: {
                    "created_at": string,"display_order": number,"name_ar": string,"name_en": string,"name_tr": string,"slug": string,"updated_at": string
                  }
                  ComputedFields: never
                  Insert: {
                    "created_at"?: string,"display_order"?: number,"name_ar": string,"name_en": string,"name_tr": string,"slug": string,"updated_at"?: string
                  }
                  Update: {
                    "created_at"?: string,"display_order"?: number,"name_ar"?: string,"name_en"?: string,"name_tr"?: string,"slug"?: string,"updated_at"?: string
                  }
                  Relationships: [
                    
                  ]
                },"vehicle_images": {
                  Row: {
                    "created_at": string,"display_order": number,"height": number | null,"id": string,"is_primary": boolean,"storage_path": string,"vehicle_id": string,"width": number | null
                  }
                  ComputedFields: never
                  Insert: {
                    "created_at"?: string,"display_order"?: number,"height"?: number | null,"id"?: string,"is_primary"?: boolean,"storage_path": string,"vehicle_id": string,"width"?: number | null
                  }
                  Update: {
                    "created_at"?: string,"display_order"?: number,"height"?: number | null,"id"?: string,"is_primary"?: boolean,"storage_path"?: string,"vehicle_id"?: string,"width"?: number | null
                  }
                  Relationships: [
                    {
      foreignKeyName: "vehicle_images_vehicle_id_fkey"
      columns: ["vehicle_id"]
isOneToOne: false
      referencedRelation: "vehicles"
      referencedColumns: ["id"]
    }
                  ]
                },"vehicle_translations": {
                  Row: {
                    "description": string | null,"features": (string)[],"id": string,"locale": string,"name": string,"updated_at": string,"vehicle_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "description"?: string | null,"features"?: (string)[],"id"?: string,"locale": string,"name": string,"updated_at"?: string,"vehicle_id": string
                  }
                  Update: {
                    "description"?: string | null,"features"?: (string)[],"id"?: string,"locale"?: string,"name"?: string,"updated_at"?: string,"vehicle_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "vehicle_translations_vehicle_id_fkey"
      columns: ["vehicle_id"]
isOneToOne: false
      referencedRelation: "vehicles"
      referencedColumns: ["id"]
    }
                  ]
                },"vehicles": {
                  Row: {
                    "air_conditioning": boolean | null,"availability": string | null,"brand": string,"category": string | null,"created_at": string,"currency": string,"daily_price": number | null,"display_order": number,"doors": number | null,"fuel_type": string | null,"id": string,"is_active": boolean,"is_featured": boolean,"luggage_capacity": number | null,"model": string,"model_year": number | null,"passenger_capacity": number | null,"show_price": boolean,"slug": string,"transmission": string | null,"updated_at": string
                  }
                  ComputedFields: never
                  Insert: {
                    "air_conditioning"?: boolean | null,"availability"?: string | null,"brand": string,"category"?: string | null,"created_at"?: string,"currency"?: string,"daily_price"?: number | null,"display_order"?: number,"doors"?: number | null,"fuel_type"?: string | null,"id"?: string,"is_active"?: boolean,"is_featured"?: boolean,"luggage_capacity"?: number | null,"model": string,"model_year"?: number | null,"passenger_capacity"?: number | null,"show_price"?: boolean,"slug": string,"transmission"?: string | null,"updated_at"?: string
                  }
                  Update: {
                    "air_conditioning"?: boolean | null,"availability"?: string | null,"brand"?: string,"category"?: string | null,"created_at"?: string,"currency"?: string,"daily_price"?: number | null,"display_order"?: number,"doors"?: number | null,"fuel_type"?: string | null,"id"?: string,"is_active"?: boolean,"is_featured"?: boolean,"luggage_capacity"?: number | null,"model"?: string,"model_year"?: number | null,"passenger_capacity"?: number | null,"show_price"?: boolean,"slug"?: string,"transmission"?: string | null,"updated_at"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "vehicles_category_fkey"
      columns: ["category"]
isOneToOne: false
      referencedRelation: "vehicle_categories"
      referencedColumns: ["slug"]
    }
                  ]
                }
          }
          Views: {
            [_ in never]: never
          }
          Functions: {
            "analytics_report":
{ Args: { "p_from": string,"p_to": string }; Returns: Json
                           },
"google_reviews_choose":
{ Args: { "p_location": string }; Returns: Json
                           },
"google_reviews_configure":
{ Args: { "p_client_id": string,"p_client_secret": string }; Returns: undefined
                           },
"google_reviews_connect":
{ Args: { "p_code": string,"p_redirect_uri": string }; Returns: Json
                           },
"google_reviews_disconnect":
{ Args: Record<PropertyKey, never>; Returns: undefined
                           },
"google_reviews_status":
{ Args: Record<PropertyKey, never>; Returns: Json
                           },
"google_reviews_sync":
{ Args: Record<PropertyKey, never>; Returns: Json
                           },
"is_admin":
{ Args: Record<PropertyKey, never>; Returns: boolean
                           },
"reorder_content":
{ Args: { "p_collection": string,"p_ids": (string)[] }; Returns: undefined
                           },
"reorder_items":
{ Args: { "p_ids": (string)[],"p_table": string }; Returns: undefined
                           },
"save_content":
{ Args: { "p_collection": string,"p_id": string,"p_item": Json,"p_links"?: Json,"p_translations"?: Json }; Returns: string
                           },
"save_vehicle":
{ Args: { "p_id": string,"p_translations": Json,"p_vehicle": Json }; Returns: string
                           },
"set_primary_vehicle_image":
{ Args: { "p_image_id": string }; Returns: undefined
                           },
"track_event":
{ Args: { "p_content_slug": string,"p_content_type": string,"p_country": string,"p_device": string,"p_event": string,"p_fingerprint": string,"p_locale": string,"p_path": string,"p_referrer": string }; Returns: undefined
                           }
          }
          Enums: {
            [_ in never]: never
          }
          CompositeTypes: {
            [_ in never]: never
          }
        }
}

type DatabaseWithoutInternals = Omit<Database, '__InternalSupabase'>

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
  ? (DefaultSchema["Tables"] & DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
      Row: infer R
    }
    ? R
    : never
  : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
  ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
      Insert: infer I
    }
    ? I
    : never
  : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
  ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
      Update: infer U
    }
    ? U
    : never
  : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never
> = DefaultSchemaEnumNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
  ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
  : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never
> = PublicCompositeTypeNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
  ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
  : never

export const Constants = {
  "graphql_public": {
          Enums: {
            
          }
        },"public": {
          Enums: {
            
          }
        }
} as const
