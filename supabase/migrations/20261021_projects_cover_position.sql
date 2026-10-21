-- Add cover_position column to projects table
ALTER TABLE public.projects 
ADD COLUMN IF NOT EXISTS cover_position jsonb DEFAULT '{"x": 50, "y": 50}'::jsonb;
