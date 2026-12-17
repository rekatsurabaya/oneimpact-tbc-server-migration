import React from "react";
import imgUrl from "../../assets/images/imageUrl";
import { Grid } from "@material-ui/core";
import ExitToAppIcon from '@material-ui/icons/ExitToApp';
import { Link } from "react-router-dom";

const LaporHotline = (props) => {

  const goToOnboarding = () => {
    props.history.push('/Onboarding')
  }

  return (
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

        <Grid container spacing={2} className="mx-auto p-5 pt-4">
            <Grid item xs={11} className="row d-flex align-items-center justify-content-center mx-auto">
              <Grid container spacing={2} >
                <Grid item xs={12}>
                  <img src={imgUrl.hotlineimg1} class="img-fluid"/>
                </Grid>
              </Grid>
            </Grid>
        </Grid>
        <Grid container spacing={2} className="mx-auto pt-4 p-5 hotlineimgholdermain">
            <Grid item xs={11} className="row d-flex align-items-center justify-content-center mx-auto">
              <Grid container spacing={2} >
                <Grid item xs={4} >
                  <p class="text-center mb-0">
                    <img src={imgUrl.hotlineimg2} class="img-fluid"/>
                  </p>
                  <p class="text-center">
                    <a href="http://wa.me/6281387555520" class="pdfredirectredbtn p1035px" target="_blank">
                        Hubungi
                    </a> 
                  </p>
                </Grid>
                <Grid item xs={4}>
                  <p class="text-center mb-0">
                    <img src={imgUrl.hotlineimg4} class="img-fluid"/>
                  </p>
                  <p class="text-center">
                    <a href="http://wa.me/6281387555521" class="pdfredirectredbtn p1035px" target="_blank">
                        Hubungi
                    </a>  
                  </p>
                </Grid>
                <Grid item xs={4}>
                  <p class="text-center mb-0">
                    <img src={imgUrl.hotlineimg3} class="img-fluid"/>
                  </p>
                  <p class="text-center">
                    <a href="http://wa.me/6281387555519" class="pdfredirectredbtn p1035px" target="_blank">
                        Hubungi
                    </a> 
                  </p>
                </Grid>
              </Grid>
            </Grid>   
            <Grid item xs={11} className="row d-flex align-items-center justify-content-center mx-auto">
              <Grid container spacing={2} >
                <Grid item xs={4} >
                  <p class="text-center mb-0">
                    <img src={imgUrl.hotlineimg5} class="img-fluid"/>
                  </p>
                  <p class="text-center">
                    <a href="http://wa.me/6281387555518" class="pdfredirectredbtn p1035px" target="_blank">
                        Hubungi
                    </a> 
                  </p>
                </Grid>
                <Grid item xs={4}>
                  <p class="text-center mb-0">
                    <img src={imgUrl.hotlineimg7} class="img-fluid"/>
                  </p>
                  <p class="text-center">
                    <a href="http://wa.me/6281387555560" class="pdfredirectredbtn p1035px" target="_blank">
                        Hubungi
                    </a>  
                  </p>
                </Grid>
                <Grid item xs={4}>
                  <p class="text-center mb-0">
                    <img src={imgUrl.hotlineimg8} class="img-fluid"/>
                  </p>
                  <p class="text-center">
                    <a href="http://wa.me/6281387555561" class="pdfredirectredbtn p1035px" target="_blank">
                        Hubungi
                    </a> 
                  </p>
                </Grid>
              </Grid>
            </Grid>
            <Grid item xs={11} className="row d-flex align-items-center justify-content-center mx-auto">
              <Grid container spacing={2} >
                <Grid item xs={4} >
                  <p class="text-center mb-0">
                    <img src={imgUrl.hotlineimg9} class="img-fluid"/>
                  </p>
                  <p class="text-center">
                    <a href="http://wa.me/6281387555562" class="pdfredirectredbtn p1035px" target="_blank">
                        Hubungi
                    </a> 
                  </p>
                </Grid>
                <Grid item xs={4}>
                  <p class="text-center mb-0">
                    <img src={imgUrl.hotlineimg10} class="img-fluid"/>
                  </p>
                  <p class="text-center">
                    <a href="http://wa.me/6281387555506" class="pdfredirectredbtn p1035px" target="_blank">
                        Hubungi
                    </a>  
                  </p>
                </Grid>
                <Grid item xs={4}>
                  <p class="text-center mb-0">
                    <img src={imgUrl.hotlineimg11} class="img-fluid"/>
                  </p>
                  <p class="text-center">
                    <a href="http://wa.me/6281387555507" class="pdfredirectredbtn p1035px" target="_blank">
                        Hubungi
                    </a> 
                  </p>
                </Grid>
              </Grid>
            </Grid>
            <Grid item xs={11} className="row d-flex align-items-center justify-content-center mx-auto">
              <Grid container spacing={2} >
                <Grid item xs={4} >
                  <p class="text-center mb-0">
                    <img src={imgUrl.hotlineimg12} class="img-fluid"/>
                  </p>
                  <p class="text-center">
                    <a href="http://wa.me/6281387555508" class="pdfredirectredbtn p1035px" target="_blank">
                        Hubungi
                    </a> 
                  </p>
                </Grid>
                <Grid item xs={4}>
                  <p class="text-center mb-0">
                    <img src={imgUrl.hotlineimg15} class="img-fluid"/>
                  </p>
                  <p class="text-center">
                    <a href="http://wa.me/6281387555539" class="pdfredirectredbtn p1035px" target="_blank">
                        Hubungi
                    </a>  
                  </p>
                </Grid>
                <Grid item xs={4}>
                  <p class="text-center mb-0">
                    <img src={imgUrl.hotlineimg14} class="img-fluid"/>
                  </p>
                  <p class="text-center">
                    <a href="http://wa.me/6281387555540" class="pdfredirectredbtn p1035px" target="_blank">
                        Hubungi
                    </a> 
                  </p>
                </Grid>
              </Grid>
            </Grid>
            <Grid item xs={11} className="row d-flex align-items-center justify-content-center mx-auto">
              <Grid container spacing={2} >
                <Grid item xs={4} >
                  <p class="text-center mb-0">
                    <img src={imgUrl.hotlineimg6} class="img-fluid"/>
                  </p>
                  <p class="text-center">
                    <a href="http://wa.me/6281387555563" class="pdfredirectredbtn p1035px" target="_blank">
                        Hubungi
                    </a> 
                  </p>
                </Grid>
              </Grid>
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
    </div>
  )
}

export default LaporHotline;