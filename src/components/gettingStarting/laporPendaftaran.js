import React from "react";
import imgUrl from "../../assets/images/imageUrl";
import { Grid } from "@material-ui/core";
import ExitToAppIcon from '@material-ui/icons/ExitToApp';
import { Link } from "react-router-dom";

const LaporPendaftaran = (props) => {

  const goToOnboarding = () => {
    props.history.push('/Onboarding')
  }

  return(
    <div>
      <div class="container">
        <div class="col-lg-10 mx-auto p-4">
          <div class="row d-flex align-items-center justify-content-center headerlogorowdiv">
              <div class="d-inline w-fitcontent">
                  <img src={imgUrl.logo1} class="img-fluid"/>
                  <img src={imgUrl.logo2} class="img-fluid"/>
                  <img src={imgUrl.logo3} class="img-fluid"/>
              </div>
          </div>
        </div>
      </div> 

      <Grid container spacing={2} className="mx-auto p-5 pt-4">
        <Grid item xs={12}>
          <p class="text-center mb-0 apptitle">FORM ADUAN <br/>
                    BAGI PASIEN DAN PENYINTAS TBC
          </p>
        </Grid>
      </Grid>
      
      <Grid container spacing={2} className="mx-auto p-5 pt-4 ">
        <Grid item xs={9} className="row d-flex col-lg-9 col-md-9 col-9 headingdiv m0-auto">
          <p class="orangeheading">1. Akses Layanan</p>
          <p class="redheading">2. Enabler</p>
          <p class="blueheading">3. Konseling</p>
          <p class="greenheading">4. Stigma & Diskriminasi</p>
        </Grid>
      </Grid>

      <Grid container spacing={2} className="mx-auto p-5 pt-4 mt-3 pt-3">
            <Grid item xs={12} className="hotlinelink">
              <Link onClick={() => goToOnboarding()}>
                <p class="text-center" className="homelinkredbtn hotlinebtn">
                  <ExitToAppIcon></ExitToAppIcon>
                  <span>Kembali ke Beranda</span>
                </p>
              </Link>
            </Grid>
      </Grid>

      <Grid container spacing={2}>
          <Grid item xs={12} className="row d-flex justify-content-center mb-3">
            <p class="footertext">ⓒ 2022 POP TB Indonesia. All Rights Reserved</p>
          </Grid>
      </Grid>

    </div>
  )
}

export default LaporPendaftaran;