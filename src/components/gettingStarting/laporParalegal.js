import React from "react";
import imgUrl from "../../assets/images/imageUrl";
import { Grid } from "@material-ui/core";
import ExitToAppIcon from '@material-ui/icons/ExitToApp';
import { Link } from "react-router-dom";


const LaporParalegal = (props) => {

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
        <Grid item xs={11} className="row d-flex align-items-center justify-content-center mx-auto">
          <Grid container spacing={2} >
            <Grid item xs={12}>
              <img src={imgUrl.paralegalimg1} class="img-fluid"/>
            </Grid>
          </Grid>
        </Grid>
      </Grid>
      <Grid container spacing={2} className="mx-auto pt-4 p-5 hotlineimgholdermain">
            <Grid item xs={11} className="row d-flex align-items-center justify-content-center mx-auto">
              <Grid container spacing={2} >
                <Grid item xs={3} >
                  <p class="text-center mb-0">
                    <img src={imgUrl.paralegalimg2} class="img-fluid"/>
                  </p>
                  <p class="text-center">
                    <a href="http://wa.me/6287838912152" class="pdfredirectredbtn p1035px" target="_blank">
                        Hubungi
                    </a>
                  </p>
                </Grid>
                <Grid item xs={3}>
                  <p class="text-center mb-0">
                    <img src={imgUrl.paralegalimg3} class="img-fluid"/>
                  </p>
                  <p class="text-center">
                    <a href="http://wa.me/6285891077820" class="pdfredirectredbtn p1035px" target="_blank">
                        Hubungi
                    </a> 
                  </p>
                </Grid>
                <Grid item xs={3}>
                  <p class="text-center mb-0">
                    <img src={imgUrl.paralegalimg4} class="img-fluid"/>
                  </p>
                  <p class="text-center">
                    <a href="http://wa.me/6281520934328" class="pdfredirectredbtn p1035px" target="_blank">
                        Hubungi
                    </a>   
                  </p>
                </Grid>
                <Grid item xs={3}>
                  <p class="text-center mb-0">
                    <img src={imgUrl.paralegalimg5} class="img-fluid"/>
                  </p>
                  <p class="text-center">
                    <a href="http://wa.me/6281315375227" class="pdfredirectredbtn p1035px" target="_blank">
                        Hubungi
                    </a>  
                  </p>
                </Grid>
              </Grid>
            </Grid>
            <Grid item xs={11} className="row d-flex align-items-center justify-content-center mx-auto">
              <Grid container spacing={2} >
                <Grid item xs={3} >
                  <p class="text-center mb-0">
                    <img src={imgUrl.paralegalimg6} class="img-fluid"/>
                  </p>
                  <p class="text-center">
                    <a href="http://wa.me/6285773974576" class="pdfredirectredbtn p1035px" target="_blank">
                        Hubungi
                    </a>
                  </p>
                </Grid>
                <Grid item xs={3}>
                  <p class="text-center mb-0">
                    <img src={imgUrl.paralegalimg7} class="img-fluid"/>
                  </p>
                  <p class="text-center">
                    <a href="http://wa.me/6281381085847" class="pdfredirectredbtn p1035px" target="_blank">
                        Hubungi
                    </a> 
                  </p>
                </Grid>
                <Grid item xs={3}>
                  <p class="text-center mb-0">
                    <img src={imgUrl.paralegalimg8} class="img-fluid"/>
                  </p>
                  <p class="text-center">
                    <a href="http://wa.me/6281776028882" class="pdfredirectredbtn p1035px" target="_blank">
                        Hubungi
                    </a>   
                  </p>
                </Grid>
                <Grid item xs={3}>
                  <p class="text-center mb-0">
                    <img src={imgUrl.paralegalimg9} class="img-fluid"/>
                  </p>
                  <p class="text-center">
                    <a href="http://wa.me/62895328672017" class="pdfredirectredbtn p1035px" target="_blank">
                        Hubungi
                    </a>  
                  </p>
                </Grid>
              </Grid>
            </Grid>
            <Grid item xs={11} className="row d-flex align-items-center justify-content-center mx-auto">
              <Grid container spacing={2} >
                <Grid item xs={3} >
                  <p class="text-center mb-0">
                    <img src={imgUrl.paralegalimg10} class="img-fluid"/>
                  </p>
                  <p class="text-center">
                    <a href="http://wa.me/6285930454086" class="pdfredirectredbtn p1035px" target="_blank">
                        Hubungi
                    </a>
                  </p>
                </Grid>
                <Grid item xs={3}>
                  <p class="text-center mb-0">
                    <img src={imgUrl.paralegalimg11} class="img-fluid"/>
                  </p>
                  <p class="text-center">
                    <a href="http://wa.me/6283836087050" class="pdfredirectredbtn p1035px" target="_blank">
                        Hubungi
                    </a> 
                  </p>
                </Grid>
                <Grid item xs={3}>
                  <p class="text-center mb-0">
                    <img src={imgUrl.paralegalimg12} class="img-fluid"/>
                  </p>
                  <p class="text-center">
                    <a href="http://wa.me/6283896485444" class="pdfredirectredbtn p1035px" target="_blank">
                        Hubungi
                    </a>   
                  </p>
                </Grid>
                <Grid item xs={3}>
                  <p class="text-center mb-0">
                    <img src={imgUrl.paralegalimg13} class="img-fluid"/>
                  </p>
                  <p class="text-center">
                    <a href="http://wa.me/6281222726682" class="pdfredirectredbtn p1035px" target="_blank">
                        Hubungi
                    </a>  
                  </p>
                </Grid>
              </Grid>
            </Grid>
            <Grid item xs={11} className="row d-flex align-items-center justify-content-center mx-auto">
              <Grid container spacing={2} >
                <Grid item xs={3} >
                  <p class="text-center mb-0">
                    <img src={imgUrl.paralegalimg14} class="img-fluid"/>
                  </p>
                  <p class="text-center">
                    <a href="http://wa.me/6281224990913" class="pdfredirectredbtn p1035px" target="_blank">
                        Hubungi
                    </a>
                  </p>
                </Grid>
                <Grid item xs={3}>
                  <p class="text-center mb-0">
                    <img src={imgUrl.paralegalimg15} class="img-fluid"/>
                  </p>
                  <p class="text-center">
                    <a href="http://wa.me/6281219553858" class="pdfredirectredbtn p1035px" target="_blank">
                        Hubungi
                    </a> 
                  </p>
                </Grid>
                <Grid item xs={3}>
                  <p class="text-center mb-0">
                    <img src={imgUrl.paralegalimg16} class="img-fluid"/>
                  </p>
                  <p class="text-center">
                    <a href="http://wa.me/6281314948699" class="pdfredirectredbtn p1035px" target="_blank">
                        Hubungi
                    </a>   
                  </p>
                </Grid>
                <Grid item xs={3}>
                  <p class="text-center mb-0">
                    <img src={imgUrl.paralegalimg17} class="img-fluid"/>
                  </p>
                  <p class="text-center">
                    <a href="http://wa.me/6281224990592" class="pdfredirectredbtn p1035px" target="_blank">
                        Hubungi
                    </a>  
                  </p>
                </Grid>
              </Grid>
            </Grid>
            <Grid item xs={11} className="row d-flex align-items-center justify-content-center mx-auto">
              <Grid container spacing={2} >
                <Grid item xs={3} >
                  <p class="text-center mb-0">
                    <img src={imgUrl.paralegalimg18} class="img-fluid"/>
                  </p>
                  <p class="text-center">
                    <a href="http://wa.me/6283821068210" class="pdfredirectredbtn p1035px" target="_blank">
                        Hubungi
                    </a>
                  </p>
                </Grid>
                <Grid item xs={3}>
                  <p class="text-center mb-0">
                    <img src={imgUrl.paralegalimg19} class="img-fluid"/>
                  </p>
                  <p class="text-center">
                    <a href="http://wa.me/6283813422677" class="pdfredirectredbtn p1035px" target="_blank">
                        Hubungi
                    </a> 
                  </p>
                </Grid>
                <Grid item xs={3}>
                  <p class="text-center mb-0">
                    <img src={imgUrl.paralegalimg20} class="img-fluid"/>
                  </p>
                  <p class="text-center">
                    <a href="http://wa.me/6285716538138" class="pdfredirectredbtn p1035px" target="_blank">
                        Hubungi
                    </a>   
                  </p>
                </Grid>
                <Grid item xs={3}>
                  <p class="text-center mb-0">
                    <img src={imgUrl.paralegalimg21} class="img-fluid"/>
                  </p>
                  <p class="text-center">
                    <a href="http://wa.me/6285712105903" class="pdfredirectredbtn p1035px" target="_blank">
                        Hubungi
                    </a>  
                  </p>
                </Grid>
              </Grid>
            </Grid>
            <Grid item xs={11} className="row d-flex align-items-center justify-content-center mx-auto">
              <Grid container spacing={2} >
                <Grid item xs={3} >
                  <p class="text-center mb-0">
                    <img src={imgUrl.paralegalimg22} class="img-fluid"/>
                  </p>
                  <p class="text-center">
                    <a href="http://wa.me/6281228213011" class="pdfredirectredbtn p1035px" target="_blank">
                        Hubungi
                    </a>
                  </p>
                </Grid>
                <Grid item xs={3}>
                  <p class="text-center mb-0">
                    <img src={imgUrl.paralegalimg23} class="img-fluid"/>
                  </p>
                  <p class="text-center">
                    <a href="http://wa.me/6285290252213" class="pdfredirectredbtn p1035px" target="_blank">
                        Hubungi
                    </a> 
                  </p>
                </Grid>
                <Grid item xs={3}>
                  <p class="text-center mb-0">
                    <img src={imgUrl.paralegalimg24} class="img-fluid"/>
                  </p>
                  <p class="text-center">
                    <a href="http://wa.me/6287723870284" class="pdfredirectredbtn p1035px" target="_blank">
                        Hubungi
                    </a>   
                  </p>
                </Grid>
                <Grid item xs={3}>
                  <p class="text-center mb-0">
                    <img src={imgUrl.paralegalimg25} class="img-fluid"/>
                  </p>
                  <p class="text-center">
                    <a href="http://wa.me/6283834853166" class="pdfredirectredbtn p1035px" target="_blank">
                        Hubungi
                    </a>  
                  </p>
                </Grid>
              </Grid>
            </Grid>
            <Grid item xs={11} className="row d-flex align-items-center justify-content-center mx-auto">
              <Grid container spacing={2} >
                <Grid item xs={3} >
                  <p class="text-center mb-0">
                    <img src={imgUrl.paralegalimg26} class="img-fluid"/>
                  </p>
                  <p class="text-center">
                    <a href="http://wa.me/6281216799690" class="pdfredirectredbtn p1035px" target="_blank">
                        Hubungi
                    </a>
                  </p>
                </Grid>
                <Grid item xs={3}>
                  <p class="text-center mb-0">
                    <img src={imgUrl.paralegalimg27} class="img-fluid"/>
                  </p>
                  <p class="text-center">
                    <a href="http://wa.me/6285733275532" class="pdfredirectredbtn p1035px" target="_blank">
                        Hubungi
                    </a> 
                  </p>
                </Grid>
                <Grid item xs={3}>
                  <p class="text-center mb-0">
                    <img src={imgUrl.paralegalimg28} class="img-fluid"/>
                  </p>
                  <p class="text-center">
                    <a href="http://wa.me/6285645428834" class="pdfredirectredbtn p1035px" target="_blank">
                        Hubungi
                    </a>   
                  </p>
                </Grid>
                <Grid item xs={3}>
                  <p class="text-center mb-0">
                    <img src={imgUrl.paralegalimg29} class="img-fluid"/>
                  </p>
                  <p class="text-center">
                    <a href="http://wa.me/6283147671178" class="pdfredirectredbtn p1035px" target="_blank">
                        Hubungi
                    </a>  
                  </p>
                </Grid>
              </Grid>
            </Grid>
            <Grid item xs={11} className="row d-flex align-items-center justify-content-center mx-auto">
              <Grid container spacing={2} >
                <Grid item xs={3} >
                  <p class="text-center mb-0">
                    <img src={imgUrl.paralegalimg30} class="img-fluid"/>
                  </p>
                  <p class="text-center">
                    <a href="http://wa.me/6281553988952" class="pdfredirectredbtn p1035px" target="_blank">
                        Hubungi
                    </a>
                  </p>
                </Grid>
                <Grid item xs={3}>
                  <p class="text-center mb-0">
                    <img src={imgUrl.paralegalimg31} class="img-fluid"/>
                  </p>
                  <p class="text-center">
                    <a href="http://wa.me/6282143313400" class="pdfredirectredbtn p1035px" target="_blank">
                        Hubungi
                    </a> 
                  </p>
                </Grid>
                <Grid item xs={3}>
                  <p class="text-center mb-0">
                    <img src={imgUrl.paralegalimg32} class="img-fluid"/>
                  </p>
                  <p class="text-center">
                    <a href="http://wa.me/6282140982699" class="pdfredirectredbtn p1035px" target="_blank">
                        Hubungi
                    </a>   
                  </p>
                </Grid>
                <Grid item xs={3}>
                  <p class="text-center mb-0">
                    <img src={imgUrl.paralegalimg33} class="img-fluid"/>
                  </p>
                  <p class="text-center">
                    <a href="http://wa.me/6282288307162" class="pdfredirectredbtn p1035px" target="_blank">
                        Hubungi
                    </a>  
                  </p>
                </Grid>
              </Grid>
            </Grid>
            <Grid item xs={11} className="row d-flex align-items-center justify-content-center mx-auto">
              <Grid container spacing={2} >
                <Grid item xs={3} >
                  <p class="text-center mb-0">
                    <img src={imgUrl.paralegalimg34} class="img-fluid"/>
                  </p>
                  <p class="text-center">
                    <a href="http://wa.me/6283898926543" class="pdfredirectredbtn p1035px" target="_blank">
                        Hubungi
                    </a>
                  </p>
                </Grid>
                <Grid item xs={3}>
                  <p class="text-center mb-0">
                    <img src={imgUrl.paralegalimg35} class="img-fluid"/>
                  </p>
                  <p class="text-center">
                    <a href="http://wa.me/6282362086993" class="pdfredirectredbtn p1035px" target="_blank">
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
  )
}

export default LaporParalegal;