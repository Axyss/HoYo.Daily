type ClaimResponse = { data: object; retcode: number; message: string };
export interface ClaimableGame {
  name: string;
  claimRewards(): Promise<object>;
  getClaimCount(): Promise<number>;
}

const gameClasses = [
  class GenshinImpact implements ClaimableGame {
    name: string = "Genshin Impact";

    async claimRewards(): Promise<ClaimResponse> {
      const response = await fetch("https://sg-hk4e-api.hoyolab.com/event/sol/sign", {
        method: "POST",
        credentials: "include",
        body: JSON.stringify({ act_id: "e202102251931481", lang: "en-us" }),
      });
      return await response.json();
    }

    async getClaimCount(): Promise<number> {
      const response = await fetch(
        "https://sg-hk4e-api.hoyolab.com/event/sol/resign_info?act_id=e202102251931481&lang=en-us",
        { credentials: "include" },
      );
      return (await response.json()).data?.sign_cnt ?? -1;
    }
  },

  class HonkaiStarRail implements ClaimableGame {
    name: string = "Honkai Star Rail";

    async claimRewards(): Promise<ClaimResponse> {
      const response = await fetch("https://sg-public-api.hoyolab.com/event/luna/hkrpg/os/sign", {
        method: "POST",
        credentials: "include",
        body: JSON.stringify({ act_id: "e202303301540311", lang: "en-us" }),
      });
      return await response.json();
    }

    async getClaimCount(): Promise<number> {
      const response = await fetch(
        "https://sg-public-api.hoyolab.com/event/luna/hkrpg/os/info?lang=en-us&act_id=e202303301540311",
        { credentials: "include" },
      );
      return (await response.json()).data?.total_sign_day ?? -1;
    }
  },

  class ZenlessZoneZero implements ClaimableGame {
    name: string = "Zenless Zone Zero";

    async claimRewards(): Promise<ClaimResponse> {
      const response = await fetch("https://sg-public-api.hoyolab.com/event/luna/zzz/os/sign", {
        method: "POST",
        credentials: "include",
        body: JSON.stringify({ act_id: "e202406031448091", lang: "en-us" }),
        headers: {
          "X-Rpc-Signgame": "zzz",
        },
      });
      return await response.json();
    }

    async getClaimCount(): Promise<number> {
      const response = await fetch(
        "https://sg-public-api.hoyolab.com/event/luna/zzz/os/info?lang=en-us&act_id=e202406031448091",
        {
          credentials: "include",
          headers: {
            "X-Rpc-Signgame": "zzz",
          },
        },
      );
      return (await response.json()).data?.total_sign_day ?? -1;
    }
  },

  class HonkaiImpact3rd implements ClaimableGame {
    name: string = "Honkai Impact 3rd";

    async claimRewards(): Promise<ClaimResponse> {
      const response = await fetch("https://sg-public-api.hoyolab.com/event/mani/sign", {
        method: "POST",
        credentials: "include",
        body: JSON.stringify({ act_id: "e202110291205111", lang: "en-us" }),
      });
      return await response.json();
    }

    async getClaimCount(): Promise<number> {
      const response = await fetch(
        "https://sg-public-api.hoyolab.com/event/mani/info?lang=en-us&act_id=e202110291205111",
        { credentials: "include" },
      );
      return (await response.json()).data?.total_sign_day ?? -1;
    }
  },

  class TearsOfThemis implements ClaimableGame {
    name: string = "Tears of Themis";

    async claimRewards(): Promise<ClaimResponse> {
      const response = await fetch("https://sg-public-api.hoyolab.com/event/luna/nxx/os/sign", {
        method: "POST",
        credentials: "include",
        body: JSON.stringify({ act_id: "e202202281857121", lang: "en-us" }),
      });
      return await response.json();
    }

    async getClaimCount(): Promise<number> {
      const response = await fetch(
        "https://sg-public-api.hoyolab.com/event/luna/nxx/os/info?lang=en-us&act_id=e202202281857121",
        { credentials: "include" },
      );
      return (await response.json()).data?.total_sign_day ?? -1;
    }
  },

  class PetitPlanet implements ClaimableGame {
    name: string = "Petit Planet";

    async claimRewards(): Promise<ClaimResponse> {
      const response = await fetch("https://sg-act-public-api.hoyolab.com/event/luna/hyg/os/sign", {
        method: "POST",
        body: JSON.stringify({ act_id: "e202611201450041", lang: "en-us" }),
        headers: {
          "X-Rpc-Signgame": "hyg",
        },
      });
      return await response.json();
    }

    async getClaimCount(): Promise<number> {
      const response = await fetch(
        "https://sg-act-public-api.hoyolab.com/event/luna/hyg/os/info?lang=en-us&act_id=e202611201450041",
        {
          headers: {
            "X-Rpc-Signgame": "hyg",
          },
        },
      );
      return (await response.json()).data?.total_sign_day ?? -1;
    }
  },
];

export const gameInstances = gameClasses.map((GameClass) => new GameClass());
