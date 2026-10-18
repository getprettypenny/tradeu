# Drafting Meta ads from a deploy

`npm run ads:draft` turns the variants in `ads.json` into Meta ads for
whatever build is live. Every ad is created **paused**. Nothing goes live
or spends money until you switch it on in Ads Manager.

Each ad links to `https://tradeuni.app/play` with UTM tags, and
`utm_content` includes the deployed commit (for example
`spot-it-5c80421`). Formspree leads carry those tags, so you can tell
which ad and which build a lead came from.

## The loop

```bash
npm run deploy                     # ship the build, records the commit in .deploy-history
npm run ads:draft                  # preview the ads for that build (changes nothing)
npm run ads:draft -- --create      # create them in Ads Manager, paused
```

Then review them in Ads Manager and switch on the ones you want.

## One-time setup

You need an existing campaign and ad set in Ads Manager. The script adds
ads to that ad set; budget, audience and schedule stay under your control
there.

1. **Meta app.** At developers.facebook.com, create an app of type
   Business and add the **Marketing API** product.
2. **System user token.** In Business Settings → Users → System users,
   create a system user (Admin). Assign it your ad account and your
   Facebook Page. Click **Generate new token**, pick the app, and grant
   `ads_management`, `ads_read`, `pages_read_engagement` and
   `pages_show_list`.
3. **IDs.** Collect them from these places:
   - Ad account ID: Ads Manager URL (`act=...`) or Business Settings → Ad accounts
   - Page ID: your Page → About → Page transparency
   - Ad set ID: Ads Manager → Ad sets tab, add the "Ad set ID" column
4. **`.env.ads`** in the `tradeu/` folder. It's gitignored, so it never
   gets committed:

   ```
   META_ACCESS_TOKEN=...
   META_AD_ACCOUNT_ID=act_...
   META_PAGE_ID=...
   META_AD_SET_ID=...
   ```

5. **Images.** Add the images named in `ads.json` to `ads/creative/`.

## Changing the ads

Edit `ads.json`: copy, headline, image and call to action
(`PLAY_GAME`, `LEARN_MORE`, `SIGN_UP`, ...). Give each variant a short
`id`, because it shows up in `utm_content` and in the ad name.
