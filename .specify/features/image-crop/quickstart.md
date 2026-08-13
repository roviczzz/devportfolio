# Quickstart Validation Guide: Image Crop / Photo Display Fix

## Validation Scenarios

### 1. Upload and Crop Avatar
**Prerequisites**: Application running locally, logged into the Admin panel (`/admin`).
1. Navigate to "Profile & About" in the Admin panel.
2. Click to upload a new "Profile Photo (Avatar)".
3. The cropping modal should now show `react-avatar-editor` with a strict 1:1 square overlay.
4. You should only be able to Zoom and Rotate the image via the sliders/controls.
5. In the cropping modal, position the crop specifically (e.g., center the subject's face).
6. Save the profile.
**Expected Outcome**: The preview in the Admin panel accurately reflects the chosen crop.

### 2. Verify Display in Portfolio
**Prerequisites**: Completed Scenario 1.
1. Open the home page (`/`) of the portfolio.
2. Observe the profile picture in the hero section.
**Expected Outcome**: The profile picture is framed exactly as it was in the cropping modal, with no unexpected zooming, panning, or offset. It fits perfectly in its 139px by 139px container.