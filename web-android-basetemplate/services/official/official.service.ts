import ApiService from '../api/api.service';

export type OfficialParams = {
  page?: number;
  page_size?: number;
  is_active?: boolean;
};

class OfficialService {
  /**
   * GET ALL OFFICIALS
   */
  // async getOfficials(params?: OfficialParams) {
  //   const response = await ApiService.get('/officials', params);

  //   /*
  //    * Backend response can be:
  //    *
  //    * {
  //    *   items: [...],
  //    *   total: 10
  //    * }
  //    *
  //    * or
  //    *
  //    * {
  //    *   data: {
  //    *     items: [...],
  //    *     total: 10
  //    *   }
  //    * }
  //    */

  //   const items =
  //     response?.data?.items ??
  //     response?.items ??
  //     response?.data ??
  //     [];

  //   const total =
  //     response?.data?.total ??
  //     response?.total ??
  //     (Array.isArray(items) ? items.length : 0);

  //   const normalizedItems = Array.isArray(items)
  //     ? items.map((official: any) =>
  //         this.mapFromBackend(official)
  //       )
  //     : [];

  //   return {
  //     ...response,
  //     data: {
  //       items: normalizedItems,
  //       total,
  //     },
  //     items: normalizedItems,
  //     total,
  //   };
  // }

async getOfficials(params?: OfficialParams) {
  try {
    const response = await ApiService.get('/officials', params);

    console.log('========== OFFICIAL API RESPONSE ==========');
    console.log('RAW RESPONSE:', response);
    console.log('RESPONSE DATA:', response?.data);
    console.log('============================================');

    const body = response?.data ?? response;

    /*
     * Support all common backend response formats:
     *
     * 1. { items: [...], total: 4 }
     * 2. { data: { items: [...], total: 4 } }
     * 3. { data: [...] }
     * 4. [...]
     */

    const items =
      body?.items ??
      body?.data?.items ??
      (Array.isArray(body?.data) ? body.data : null) ??
      (Array.isArray(body) ? body : []) ??
      [];

    const total =
      body?.total ??
      body?.data?.total ??
      (Array.isArray(items) ? items.length : 0);

    const normalizedItems = Array.isArray(items)
      ? items.map((official: any) =>
          this.mapFromBackend(official)
        )
      : [];

    console.log(
      'NORMALIZED OFFICIALS:',
      normalizedItems
    );

    console.log(
      'NORMALIZED OFFICIAL COUNT:',
      normalizedItems.length
    );

    return {
      ...response,

      data: {
        items: normalizedItems,
        total,
      },

      items: normalizedItems,
      total,
    };
  } catch (error) {
    console.error(
      'GET OFFICIALS ERROR:',
      error
    );

    throw error;
  }
}

  /**
   * CREATE OFFICIAL
   */
  async createOfficial(data: any) {
    const payload = this.mapToBackend(data);

    console.log('CREATE OFFICIAL PAYLOAD:', payload);

    return ApiService.post('/officials', payload);
  }

  /**
   * UPDATE OFFICIAL
   */
  async updateOfficial(id: number, data: any) {
    const payload = this.mapToBackend(data);

    console.log('UPDATE OFFICIAL PAYLOAD:', payload);

    return ApiService.put(`/officials/${id}`, payload);
  }

  /**
   * DELETE OFFICIAL
   */
  async deleteOfficial(id: number) {
    return ApiService.delete(`/officials/${id}`);
  }

  /**
   * RESTORE OFFICIAL
   */
  async restoreOfficial(id: number) {
    return ApiService.post(`/officials/${id}/restore`, {});
  }

  /**
   * FRONTEND -> BACKEND
   *
   * Backend fields:
   * official_name
   * role_title
   * mobile
   * email
   * state
   * city
   * date_of_birth
   * gender
   */
  private mapToBackend(data: any) {
    /*
     * Support both:
     *
     * New format:
     * {
     *   official_name,
     *   role_title,
     *   mobile
     * }
     *
     * Old modal format:
     * {
     *   firstName,
     *   lastName,
     *   phoneNo
     * }
     */

    let officialName =
      data.official_name ||
      data.name ||
      '';

    /*
     * If the modal still sends firstName/lastName,
     * combine them into official_name.
     */
    if (!officialName) {
      officialName = [
        data.firstName,
        data.lastName,
      ]
        .filter(Boolean)
        .join(' ')
        .trim();
    }

    const mobile =
      data.mobile ||
      data.phone ||
      data.phoneNo ||
      data.phone_no ||
      null;

    const roleTitle =
      data.role_title ||
      data.role ||
      data.designation ||
      'Official';

    const payload: any = {
      official_name: officialName,
      role_title: roleTitle,
      mobile: mobile,
      email: data.email || null,
      state: data.state || '',
      city: data.city || '',
      date_of_birth:
        data.date_of_birth ||
        data.dob ||
        null,
      gender: data.gender || null,
    };

    return payload;
  }

  /**
   * BACKEND -> FRONTEND
   *
   * Backend:
   * official_name
   * mobile
   *
   * Frontend components may still use:
   * first_name
   * last_name
   * phone_no
   *
   * So we provide both formats.
   */
  // private mapFromBackend(data: any) {
  //   const officialName =
  //     data.official_name ||
  //     data.name ||
  //     '';

  //   /*
  //    * Convert:
  //    *
  //    * "Soham Patil"
  //    *
  //    * into:
  //    *
  //    * first_name = "Soham"
  //    * last_name  = "Patil"
  //    *
  //    * This keeps your existing Edit/Search code working.
  //    */
  //   const nameParts = officialName
  //     .trim()
  //     .split(/\s+/)
  //     .filter(Boolean);

  //   const firstName =
  //     nameParts.length > 0
  //       ? nameParts[0]
  //       : '';

  //   const lastName =
  //     nameParts.length > 1
  //       ? nameParts.slice(1).join(' ')
  //       : '';

  //   const mobile =
  //     data.mobile ||
  //     data.phone ||
  //     data.phone_no ||
  //     null;

  //   const dob =
  //     data.date_of_birth ||
  //     data.dob ||
  //     '';

  //   return {
  //     ...data,

  //     // New backend fields
  //     official_name: officialName,
  //     mobile: mobile,

  //     // Existing frontend compatibility fields
  //     first_name: firstName,
  //     last_name: lastName,
  //     phone_no: mobile,

  //     email: data.email || '',
  //     role_title: data.role_title || 'Official',
  //     state: data.state || '',
  //     city: data.city || '',
  //     gender: data.gender || '',
  //     dob: dob,
  //     date_of_birth: dob,

  //     is_active:
  //       data.is_active === undefined
  //         ? true
  //         : data.is_active,
  //   };
  // }

  private mapFromBackend(data: any) {
  const officialName =
    data?.official_name ||
    data?.name ||
    data?.full_name ||
    `${data?.first_name || ''} ${data?.last_name || ''}`.trim() ||
    '';

  const mobile =
    data?.mobile ||
    data?.phone ||
    data?.phone_no ||
    data?.phoneNumber ||
    null;

  const roleTitle =
    data?.role_title ||
    data?.role ||
    data?.official_role ||
    data?.designation ||
    'Official';

  const officialId =
    data?.id ??
    data?.official_id ??
    data?.officialId ??
    null;

  const dob =
    data?.date_of_birth ||
    data?.dob ||
    '';

  return {
    ...data,

    // Backend identity
    id: officialId,

    // Official name
    official_name: officialName,

    // Role
    role_title: roleTitle,

    // Contact
    mobile,
    phone_no: mobile,

    // Compatibility
    first_name:
      data?.first_name ||
      officialName.split(' ')[0] ||
      '',

    last_name:
      data?.last_name ||
      officialName
        .split(' ')
        .slice(1)
        .join(' ') ||
      '',

    email:
      data?.email || '',

    state:
      data?.state || '',

    city:
      data?.city || '',

    gender:
      data?.gender || '',

    dob,

    date_of_birth: dob,

    is_active:
      data?.is_active === undefined
        ? true
        : data.is_active,
  };
}
}

export default new OfficialService(); 