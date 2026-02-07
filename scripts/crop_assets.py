
import os
from PIL import Image

assets_dir = "./assets/images"

# Configuration: (Filename, Background Color, Padding Percentage, Target Size)
# Branding Colors: Blue #2563EB (RGB: 37, 99, 235), White #FFFFFF
BRAND_BLUE = (37, 99, 235, 255)
WHITE = (255, 255, 255, 255)
TRANSPARENT = (0, 0, 0, 0)

files_to_process = [
    # Main App Icon: Needs solid background (White) and padding
    ("fast-invoice-logo.png", WHITE, 0.2, (1024, 1024)),
    
    # Adaptive Foreground: Transparent background, padding
    ("fast-invoice-foreground.png", TRANSPARENT, 0.2, (1024, 1024)),
    
    # Adaptive Background: Solid color (Blue), no padding (it's the background!)
    ("fast-invoice-background.png", BRAND_BLUE, 0.0, (1024, 1024)),
    
    # Notification Icon: Transparent, padding, usually white monochrome
    ("fast-invoice-notification.png", TRANSPARENT, 0.2, (96, 96)),
     
    # Splash Screen: Resize to mobile aspect ratio (e.g. 1284x2778)
    ("fast-invoice-splashscreen.png", WHITE, 0.0, (1284, 2778)) 
]

def make_square_with_padding(image_path, bg_color, padding_pct, target_size):
    try:
        if not os.path.exists(image_path):
            print(f"File not found: {image_path}")
            return

        img = Image.open(image_path).convert("RGBA")
        
        # 1. Resize original content while maintaining aspect ratio
        original_width, original_height = img.size
        target_w, target_h = target_size
        
        # Calculate max dimension for the content within the target size considering padding
        content_max_w = int(target_w * (1 - 2 * padding_pct))
        content_max_h = int(target_h * (1 - 2 * padding_pct))
        
        # Resize logic (contain)
        ratio = min(content_max_w / original_width, content_max_h / original_height)
        new_w = int(original_width * ratio)
        new_h = int(original_height * ratio)
        
        img_resized = img.resize((new_w, new_h), Image.LANCZOS)
        
        # 2. Create new canvas
        canvas = Image.new("RGBA", target_size, bg_color)
        
        # 3. Paste resized image in center
        offset = ((target_w - new_w) // 2, (target_h - new_h) // 2)
        canvas.paste(img_resized, offset, img_resized) # Use img_resized as mask for transparency
        
        canvas.save(image_path)
        print(f"Processed {image_path}: {target_size} with {padding_pct*100}% padding")
        
    except Exception as e:
        print(f"Error processing {image_path}: {e}")

if __name__ == "__main__":
    for filename, bg_color, padding, size in files_to_process:
        path = os.path.join(assets_dir, filename)
        make_square_with_padding(path, bg_color, padding, size)
