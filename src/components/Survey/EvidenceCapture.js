import React, { Component } from "react";
import swal from "sweetalert";
import { withTranslation} from "react-i18next";
import { connect } from "react-redux";
import OffileDb from "../../config/pouchDB";
import {withRouter} from "react-router-dom";
import {withTheme} from "@material-ui/core/styles";
import Grid from "@material-ui/core/Grid";
import Swal from 'sweetalert2';
import CameraAltIcon from "@material-ui/icons/CameraAlt";
import WallpaperIcon from "@material-ui/icons/Wallpaper";
import VideoCallIcon from "@material-ui/icons/VideoCall";
import MicIcon from "@material-ui/icons/Mic";
import Loader from "../loaders/loader";
import ApiServices from "../../api/api";
import {setLsData, getLsData, removeLsData}  from "../../service/lsencryption";
import { logError } from "../../helpers/auth";

class EvidenceCapture extends Component {
  constructor(props) {
    super(props);
    this.state = {
      isLoading: false,
      anchorEl: null,
      imgcount: 0,
      changecolor: [false, false, false],
      cameravisible:true,
      imagevisible:true,
      videovisible:true,
      audiovisible:true
    };
    this.captrureImg = this.captrureImg.bind(this);
    this.galleryImg = this.galleryImg.bind(this);
    this.captureAudio = this.captureAudio.bind(this);
    this.captureVideo = this.captureVideo.bind(this);
    this.captureSuccess = this.captureSuccess.bind(this);
    this.audioCapture_Ended = this.audioCapture_Ended.bind(this);
    this.audioCapture_Failed = this.audioCapture_Failed.bind(this);
    this.uploadMediaFiles = this.uploadMediaFiles.bind(this);
    this.uploadImageServer = this.uploadImageServer.bind(this);
    this.CheckAppError = this.CheckAppError.bind(this);
    this.successCallback = this.successCallback.bind(this);
    this.getDataUri =  this.getDataUri.bind(this);
    this.uploadGalleryServer = this.uploadGalleryServer.bind(this);
  }

  componentDidMount() {
    console.log(navigator.camera);
    document.addEventListener("deviceready", this.onDeviceReady, false);
    this.getVisibility();
  }

  getVisibility(){
    var that = this;
    console.log("props",this.props)
    if(navigator.onLine){
    that.setState({
      isLoading:true
    })  
    var param ={
      "communityId": this.props.communityuid,
      "surveyId": this.props.id
    }
    if(navigator.onLine){
      OffileDb.getData("SurveyEvidenceCaptureFlags").then(function (result) {
        console.log("SurveyEvidenceCaptureFlags result>>",result)
        if (!result.status && result.status != 404) {
          that.setState({
            cameravisible : result.data.isCameraCapture,
            imagevisible : result.data.isImageCapture,
            videovisible : result.data.isVideoCapture,
            audiovisible : result.data.isAudioCapture,
            isLoading: false
          })
        }else{
          ApiServices.getSurveyEvidenceCaptureFlags(param).then((res)=>{
            try {
              console.log("res::", res)
              if (res.data.status == 200) {
                that.setState({
                  cameravisible : res.data.data.isCameraCapture,
                  imagevisible : res.data.data.isImageCapture,
                  videovisible : res.data.data.isVideoCapture,
                  audiovisible : res.data.data.isAudioCapture,
                  isLoading: false
                })
                OffileDb.setData("SurveyEvidenceCaptureFlags", res.data.data)
              }
            } catch (err) {
              console.log("err::", err)
              var errorObj = {
                component: 'EvidenceCapture',
                method: 'getVisibility',
                error: err
              }
              logError(errorObj);
            }
          })
        }
      });
    }else{
      this.loadOfflineSurveyEvidenceCaptureFlags();
    }
  }}

  loadOfflineSurveyEvidenceCaptureFlags() {
    var that = this;
    OffileDb.getData("SurveyEvidenceCaptureFlags").then(function (result) {
      console.log("SurveyEvidenceCaptureFlags result>>",result)
      if (!result.status && result.status != 404) {
        that.setState({
          cameravisible :result.data.isCameraCapture,
          imagevisible :result.data.isImageCapture,
          videovisible :result.data.isVideoCapture,
          audiovisible :result.data.isAudioCapture
        })
      }
    });
  }

  onDeviceReady() {
    console.log('cordova', window.cordova)
    console.log('camera', navigator.camera);
  }

  captrureImg() {
    const { t } = this.props;
    if (navigator.onLine) {
      console.log('camera')
      if (!navigator.camera) {
        var Camera
      } else {
        var Camera = navigator.camera
      }      
      var that = this;
      // if (window.cordova) {
      //   navigator.device.capture.captureImage(function(imageURI){
      //     console.log("imageURI", imageURI);
      //     that.uploadImageServer(imageURI);
      //   }, function (message) {
      //     console.log(message)
      //   },
      //   { limit: 1 }
      //   );
      // }
      // else {
      //   this.CheckAppError()
      // }
      if (window.cordova) {
        navigator.camera.getPicture(this.uploadGalleryServer, function (message) {
          console.log(message)
        }, {
          sourceType: Camera.PictureSourceType.CAMERA,
          destinationType: Camera.DestinationType.DATA_URL,
          correctOrientation: true,
          quality: 60,
        });
      } else {
        this.CheckAppError()
      }
    } else {
      swal({
        title: t("Functionality not available in offline mode"),
        icon: "error",
        button: "Ok",
        button: t("Ok"),
      })
    }
  }

  galleryImg() {
    const { t } = this.props;
    if (navigator.onLine) {
      console.log('gallery')
      console.log(window.cordova)
      console.log('camera', navigator.camera);
      if (!navigator.camera) {
        var Camera
      } else {
        var Camera = navigator.camera
      }
      if (window.cordova) {
        navigator.camera.getPicture(this.uploadGalleryServer, function (message) {
          console.log(message)
        }, {
          sourceType: Camera.PictureSourceType.PHOTOLIBRARY,
          destinationType: Camera.DestinationType.DATA_URL,
          correctOrientation: true
        });
      } else {
        this.CheckAppError()
      }
    }else{
      swal({
        title: t("Functionality not available in offline mode"),
        icon: "error",
        button: "Ok",
        button: t("Ok"),
      })
    }
    }

    captureAudio() {
      const { t } = this.props;
      if (navigator.onLine) {
        console.log('audio')
        const { t } = this.props;

        if (window.cordova) {
          var self = this;
          // navigator.device.capture.captureAudio(this.captureSuccess, function (message) {
          //   console.log(message)
          // }, {
          //   limit: 1,
          //   duration: 5
          // });
          self.updatebottomsheet(false)
          swal({
            title: '',
            // imageUrl: .micicon,
            icon: 'warning',
            button: t("Stop recording"),
            closeOnClickOutside: false,
            className: "swal-record"
          }).then(function () {
            self.updatebottomsheet(true)
            window.cordova.plugins.audioRecorder.audioCapture_Stop(
              self.audioCapture_Ended,
              self.audioCapture_Failed
            );
          });

          window.cordova.plugins.audioRecorder.audioCapture_Start(
            self.audioCapture_Ended,
            self.audioCapture_Failed
            , 60);
        } else {
          this.CheckAppError()
        }
      }else{
        swal({
          title: t("Functionality not available in offline mode"),
          icon: "error",
          button: "Ok",
          button: t("Ok"),
        })
      }
      }

      audioCapture_Ended(filepath){
        var mediaSrc = {};
        mediaSrc.fullPath = filepath;
        mediaSrc.type = 'audio';
        console.log("mediaSrc", mediaSrc);
        this.uploadMediaFiles(mediaSrc, 'audio')
      }

      audioCapture_Failed(audioRecording_error){
        console.log("audioRecording_path", audioRecording_error);
      }

      captureVideo() {
        const { t } = this.props;
        if (navigator.onLine) {
          console.log('video')
          if (window.cordova) {
            navigator.device.capture.captureVideo(this.captureSuccess, function (message) {
              console.log(message)
            }, {
              limit: 1,
              quality: 0,
              duration: 10
            });
          } else {
            this.CheckAppError()
          }
        }else{
          swal({
            title: t("Functionality not available in offline mode"),
            icon: "error",
            button: "Ok",
            button: t("Ok"),
          })
        }
        }

        captureSuccess(mediaSrc) {
          console.log("mediaSrc", mediaSrc);
          for (var i = 0, len = mediaSrc.length; i < len; i += 1) {
            this.uploadMediaFiles(mediaSrc[i], "video")
          }
        }

        uploadMediaFiles = function (mediaFile, type) {
          console.log(mediaFile)
          // this.setState({ isLoading: true })
          var that = this;
          var options = new window.FileUploadOptions();
          var ft = new window.FileTransfer();
          console.log(ft)
          options.fileKey = "file";
          options.resource_type = 'video';
          options.fileName = mediaFile.fullPath;
          options.mimeType = mediaFile.type;
          options.chunkedMode = false;
          options.correctOrientation = true;
          options.headers = { Connection: "close" };
          var params = new Object();
          params.cloud_name = getLsData('cloundName');
          params.upload_preset = getLsData('cloundPreset');
          params.resource_type = 'video';
          options.params = params;
          console.log(options)
          var url = "https://api.cloudinary.com/v1_1/" + params.cloud_name + "/upload";
          ft.upload(mediaFile.fullPath, encodeURI(url), function (data) {
            console.log(data)
            var res = JSON.parse(data.response)
            console.log(res)
            that.props.updateUrl(res.secure_url, type)
            if (type == "video") {
              that.successCallback(1)
            } else {
              that.successCallback(2)
            }

          }, this.failureCallback, options);
        }

        getDataUri(fileUrl){
         
          var that = this;
          // fileUrl = 'filesystem:'+fileUrl; 
          return new Promise((resolve, reject) => {
            window.resolveLocalFileSystemURL(fileUrl,(FileEntry) => {
              console.log(FileEntry);
              FileEntry.file((File) => {
                console.log(File);
                setTimeout(() => {
                let reader = new FileReader();
                let data;
                reader.onloadend = function() {
                  data=reader.result
                  console.log('RESULT', data)
                  const img = new Image();
                  img.src = data;
                  img.onerror = function () {
                    // Handle the failure properly
                    console.log("Cannot load image");
                  };
                  img.onload = function () {
                    const canvas = document.createElement("canvas");
                    canvas.width = 400;
                    canvas.height = 400;
                    const ctx = canvas.getContext("2d");
                    ctx.drawImage(img, 0, 0, 400, 400);
                    const newdata = ctx.canvas.toDataURL(img, 'image/jpeg', 1);
                    console.log("newdata",newdata)
                    resolve(newdata)
                  }          
                }
              
                if (File) {
                  reader.readAsDataURL(File);
                }
                
                reader.onerror = (e) =>{
                  console.log('Failed file read:'+e.toString());
                  
                };
              }, 500)
              });
            });  
          })
        }

        async uploadImageServer(imageURI) {
          console.log(imageURI)
          var that = this;
          const {t} = that.props;
          //var file = "data:image/jpeg;base64," + imageURI;
          var file= await this.getDataUri(imageURI[0].localURL);
          var cloud_name = getLsData('cloundName');
          var upload_preset = getLsData('cloundPreset');
          var url = "https://api.cloudinary.com/v1_1/" + cloud_name + "/image/upload";
          const formData = new FormData();
          formData.append("file", file);
          formData.append("upload_preset", upload_preset);
          fetch(url, { method: "POST", body: formData }).then((response) => {
            return response.json();
          }).then((data) => {
            console.log(data)
            that.props.updateUrl(data.secure_url, 'image')
            Swal.fire({
              title: '',
              text: '',
              imageUrl: data.url,
              imageWidth: 200,
              imageHeight: 400,
              imageAlt: '',
              showConfirmButton: true,
              confirmButtonText: t('Upload'),
            }).then((val) => {
              console.log('val',val)
              if (val.isConfirmed) {
                that.successCallback(0)
              }
            });
          });
        }

        uploadGalleryServer(imageURI) {
          console.log(imageURI)
          var that = this;
          const {t} = that.props;
          var file = "data:image/jpeg;base64," + imageURI;
          var cloud_name = getLsData('cloundName');
          var upload_preset = getLsData('cloundPreset');
          var url = "https://api.cloudinary.com/v1_1/" + cloud_name + "/image/upload";
          const formData = new FormData();
          formData.append("file", file);
          formData.append("upload_preset", upload_preset);
          fetch(url, { method: "POST", body: formData }).then((response) => {
            return response.json();
          }).then((data) => {
            console.log(data)
            that.props.updateUrl(data.secure_url, 'image')
            Swal.fire({
              title: '',
              text: '',
              imageUrl: data.url,
              imageWidth: 200,
              imageHeight: 400,
              imageAlt: '',
              showConfirmButton: true,
              confirmButtonText: t('Upload'),
            }).then((val) => {
              console.log('val',val)
              if (val.isConfirmed) {
                that.successCallback(0)
              }
            });
          });
        }

        successCallback(r) {
          console.log("props", r)
          const { t } = this.props;
          // this.setState({ isLoading: false })
          let changecolor = [...this.state.changecolor];
          let color = { ...changecolor[r] };
          color = true;
          changecolor[r] = color;
          this.setState({ changecolor })
          console.log("coloricon", changecolor);
          this.updatebottomsheet(false)
          swal({
            title: t("Successfully uploaded"),
            icon: "success",
            button: t("Ok"),
          }).then((val) => {
            this.updatebottomsheet(true)
            console.log(val)
          });
        }

        failureCallback(r) {
          const { t } = this.props;
          this.updatebottomsheet(false)
          swal({
            title: t("something went wrong"),
            icon: "info",
            button: t("Ok"),
          }).then((val) => {
            this.updatebottomsheet(true)
            console.log(val)
          });
        }

        CheckAppError() {
          const { t } = this.props;
          this.updatebottomsheet(false)
          swal({
            title: t("App Installation"),
            text: t("This Feature Available only on app!"),
            icon: "info",
            button: t("Ok"),
          }).then((val) => {
            this.updatebottomsheet(true)
            console.log(val)
          });
        }

        handlepopupClick = (event) => {
          this.setState({ anchorEl: event.currentTarget })
        };

        handlepopupClose = () => {
          this.setState({ anchorEl: null })
        };

        updatebottomsheet(flag){
          console.log(flag)
          if (this.props.updatebottomsheet) {
            this.props.updatebottomsheet(flag)
          }
        }


        render() {
          const { t } = this.props;
          const { templateID } = this.props;
          const open = Boolean(this.state.anchorEl);
          const id = open ? 'simple-popover' : undefined;
          return (
            <>
              {this.state.isLoading ? (
                <Loader isLoading={this.state.isLoading} />
              ) :
                templateID == 1 ? (
                  // <>
                  //   <Button aria-describedby={id} className="text-capitalize evidancbtn" variant="contained" onClick={this.handlepopupClick} startIcon={<AttachmentIcon />}>
                  //   {t('Attachment')}
                  //   </Button>
                  // <Popover
                  //   id={id}
                  //   open={open}
                  //   anchorEl={this.state.anchorEl}
                  //   onClose={this.handlepopupClose}
                  //   anchorOrigin={{
                  //     vertical: 'top',
                  //     horizontal: 'left',
                  //   }}
                  //   transformOrigin={{
                  //     vertical: 'bottom',
                  //     horizontal: 'left',
                  //   }}
                  // >
                  //     <Typography>
                  //       <List component="nav" aria-label="main mailbox folders">
                  //         <ListItem button onClick={this.captrureImg}>
                  //           <ListItemIcon>
                  //             <CameraAltIcon />
                  //           </ListItemIcon>
                  //           <ListItemText primary={t('Camera')} />
                  //         </ListItem>
                  //         <ListItem button onClick={this.galleryImg}>
                  //           <ListItemIcon>
                  //             <WallpaperIcon />
                  //           </ListItemIcon>
                  //           <ListItemText primary={t('Image')} />
                  //         </ListItem>
                  //         <ListItem button onClick={this.captureVideo}>
                  //           <ListItemIcon>
                  //             <VideoCallIcon />
                  //           </ListItemIcon>
                  //           <ListItemText primary={t('Video')} />
                  //         </ListItem>
                  //         <ListItem button onClick={this.captureAudio}>
                  //           <ListItemIcon>
                  //             <MicIcon />
                  //           </ListItemIcon>
                  //           <ListItemText primary={t('Audio')} />
                  //         </ListItem>
                  //       </List>
                  //     </Typography>
                  //   </Popover>
                  // </>

                  <Grid container spacing={3} className="gridcontainer evidencebtn_holder">
                    { this.state.cameravisible ? <Grid item xs className=" text-center ">
                      <div onClick={this.captrureImg} className="buttondiv">
                        {/* {this.state.changecolor[0] ? (
                  <CameraAltIcon className="successcolor"/>):(
                    <CameraAltIcon />)} */}
                        <CameraAltIcon />
                        <span>{t('Camera')}</span>
                      </div>
                    </Grid > :<div style={{ height: "40px" }}></div>}
                    { this.state.imagevisible ?  <Grid item xs className=" text-center ">
                      <div onClick={this.galleryImg} className="buttondiv">
                        {/* {this.state.changecolor[0] ? (
                  <WallpaperIcon className="successcolor"/>):(
                  <WallpaperIcon />)} */}
                        <WallpaperIcon />
                        <span>{t('Image')}</span>
                      </div>
                    </Grid> :<div style={{ height: "40px" }}></div>}
                    { this.state.videovisible ? <Grid item xs className=" text-center ">
                      <div onClick={this.captureVideo} className="buttondiv">
                        {/* {this.state.changecolor[1]?(
                    <VideoCallIcon className="successcolor"/>):(
                  <VideoCallIcon />)} */}
                        <VideoCallIcon />
                        <span>{t('Video')}</span>
                      </div>
                    </Grid> :<div style={{ height: "40px" }}></div>}
                    { this.state.audiovisible ? <Grid item xs className=" text-center ">
                      <div onClick={this.captureAudio} className="buttondiv">
                        {/* {this.state.changecolor[2]?(
                    <MicIcon className="successcolor"/>):(
                  <MicIcon />)} */}
                        <MicIcon />
                        <span>{t('Audio')}</span>
                      </div>
                    </Grid> :<div style={{ height: "40px" }}></div>}
                  </Grid >
                ) : (
                  <Grid container spacing={3} className="gridcontainer surveyevidencebtn_holder">
                    { this.state.cameravisible ? <Grid item xs className=" text-center">
                      <div onClick={this.captrureImg} className="buttondiv">
                        {this.state.changecolor[0] ? (
                          <CameraAltIcon className="surveysuccesscolor" />) : (
                          <CameraAltIcon />)}
                        <span>{t('Camera')}</span>
                      </div>
                    </Grid > :<div style={{ height: "40px" }}></div>}
                    { this.state.imagevisible ? <Grid item xs className=" text-center">
                      <div onClick={this.galleryImg} className="buttondiv">
                        {this.state.changecolor[0] ? (
                          <WallpaperIcon className="surveysuccesscolor" />) : (
                          <WallpaperIcon />)}
                        <span>{t('Image')}</span>
                      </div>
                    </Grid> :<div style={{ height: "40px" }}></div>}
                    { this.state.videovisible ? <Grid item xs className=" text-center">
                      <div onClick={this.captureVideo} className="buttondiv">
                        {this.state.changecolor[1] ? (
                          <VideoCallIcon className="surveysuccesscolor" />) : (
                          <VideoCallIcon />)}
                        <span>{t('Video')}</span>
                      </div>
                    </Grid> :<div style={{ height: "40px" }}></div>}
                    { this.state.audiovisible ? <Grid item xs className=" text-center">
                      <div onClick={this.captureAudio} className="buttondiv">
                        {this.state.changecolor[2] ? (
                          <MicIcon className="surveysuccesscolor" />) : (
                          <MicIcon />)}
                        <span>{t('Audio')}</span>
                      </div>
                    </Grid>:<div style={{ height: "40px" }}></div>}
                  </Grid >
                )
              }
            </>
          );
        }
      }

      const mapStateToProps = (state) => {
        let { storeState } = state;
        return {
          templateID: getLsData('templateID') != null ? getLsData('templateID') : storeState.templateID,
          communityuid: storeState.communityId,
          langId: storeState.langId,
          selectedComponentObj: storeState.componentObj,
        };
      };

      const TransEvidenceCapture = withTranslation()(EvidenceCapture);
      const ThemeServiceForm = withTheme(TransEvidenceCapture);
      const routeServiceForm = withRouter(ThemeServiceForm);
      export default connect(mapStateToProps, {})(routeServiceForm);
